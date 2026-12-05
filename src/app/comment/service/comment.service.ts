import { inject, injectable } from "tsyringe";
import { isValidObjectId, Types } from "mongoose";
import { TOKENS } from "../../../lib/DI/tokens.js";
import { CommentRepository } from "../repository/comment.repository.js";
import { PostRepository } from "../../post/repository/post.repository.js";
import { BlockListRepo } from "../../user/repository/block-list.repo.js";
import { PrivacyService } from "../../user/service/privacy.service.js";
import { COMMENT_MAX_LENGTH } from "../model/comment.model.js";
import { CreateCommentDto, DeleteCommentDto, GetCommentDto, GetPostCommentsQueryDto, UpdateCommentDto } from "../dto/dto.js";
import { commentErrors } from "../utils/error.js";

@injectable()
export class CommentService {

    constructor(
        @inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.BlockListRepository) private readonly blockListRepository: BlockListRepo,
        @inject(TOKENS.PrivacyService) private readonly privacyService: PrivacyService,
    ) { }

    private async assertNotBlocked(userId: string, otherUserId: string) {
        if (userId === otherUserId) return;
        if (await this.blockListRepository.isBlockedBetween(userId, otherUserId)) throw commentErrors.blocked();
    }

    // Block-list -> 403 (unchanged from Phase 1); private account / deleted author -> 404, like posts.
    private async assertCanSeePost(viewerId: string, postOwnerId: string) {
        const access = await this.privacyService.getContentAccess(viewerId, postOwnerId);
        if (access === "blocked") throw commentErrors.blocked();
        if (access !== "allowed") throw commentErrors.postNotFound();
    }

    private pagination(query: GetPostCommentsQueryDto) {
        const page = Math.max(Number(query.page) || 1, 1);
        const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
        return { page, limit, skip: (page - 1) * limit };
    }

    private assertId(id: string) {
        if (!isValidObjectId(id)) throw commentErrors.invalidId();
    }

    private assertContent(content: unknown): asserts content is string {
        if (typeof content !== "string" || !content.trim()) throw commentErrors.emptyContent();
        if (content.trim().length > COMMENT_MAX_LENGTH) throw commentErrors.contentTooLong(COMMENT_MAX_LENGTH);
    }

    private async getActivePost(postId: string) {
        this.assertId(postId);
        const post = await this.postRepository.findActiveById(postId);
        if (!post) throw commentErrors.postNotFound();
        return post;
    }

    private async getActiveComment(commentId: string) {
        this.assertId(commentId);
        const comment = await this.commentRepository.findActiveById(commentId);
        if (!comment) throw commentErrors.notFound();
        return comment;
    }

    async createComment(dto: CreateCommentDto) {
        this.assertContent(dto?.content);
        const post = await this.getActivePost(dto.postId);
        await this.assertCanSeePost(dto.userId, post.userId.toString());
        if (post.alowsComments === false) throw commentErrors.commentsDisabled();

        const comment = await this.commentRepository.create({
            content: dto.content,
            postId: new Types.ObjectId(dto.postId),
            userId: new Types.ObjectId(dto.userId),
        });
        await this.postRepository.incrementCommentsCount(dto.postId, 1);
        return comment;
    }

    async getPostComments(query: GetPostCommentsQueryDto) {
        const post = await this.getActivePost(query.postId);
        await this.assertCanSeePost(query.userId, post.userId.toString());

        // Hide comments written by anyone the requester has blocked or is blocked by.
        const hiddenUserIds = await this.blockListRepository.findBlockedUserIds(query.userId);
        const { page, limit, skip } = this.pagination(query);
        const [comments, total] = await Promise.all([
            this.commentRepository.findByPost(query.postId, { skip, limit }, hiddenUserIds),
            this.commentRepository.countByPost(query.postId, hiddenUserIds),
        ]);
        return { comments, page, limit, total };
    }

    async getCommentById(dto: GetCommentDto) {
        const comment = await this.getActiveComment(dto.commentId);

        // A comment on a soft-deleted post is no longer reachable.
        const post = await this.postRepository.findActiveById(comment.postId.toString());
        if (!post) throw commentErrors.notFound();

        await this.assertCanSeePost(dto.userId, post.userId.toString());
        await this.assertNotBlocked(dto.userId, comment.userId.toString());

        return this.commentRepository.populateAuthor(comment);
    }

    async updateComment(dto: UpdateCommentDto) {
        const comment = await this.getActiveComment(dto.commentId);
        if (comment.userId.toString() !== dto.userId) throw commentErrors.forbidden();
        this.assertContent(dto.content);

        // Comments on a soft-deleted post are frozen.
        const post = await this.postRepository.findActiveById(comment.postId.toString());
        if (!post) throw commentErrors.notFound();

        return this.commentRepository.update(
            { _id: dto.commentId, isDeleted: false },
            { content: dto.content },
            { returnDocument: "after", runValidators: true }
        );
    }

    async deleteComment(dto: DeleteCommentDto) {
        const comment = await this.getActiveComment(dto.commentId);
        const isCommentOwner = comment.userId.toString() === dto.userId;

        if (!isCommentOwner) {
            // The post owner may also remove comments on their post (even if the post was soft-deleted).
            const post = await this.postRepository.getById(comment.postId.toString());
            if (!post || post.userId.toString() !== dto.userId) throw commentErrors.forbidden();
        }

        // Filter on isDeleted: false so a concurrent double-delete only decrements the counter once.
        const deleted = await this.commentRepository.update(
            { _id: dto.commentId, isDeleted: false },
            { isDeleted: true }
        );
        if (deleted) await this.postRepository.incrementCommentsCount(comment.postId.toString(), -1);
    }
}
