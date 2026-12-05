import { inject, injectable } from "tsyringe";
import { isValidObjectId, Types } from "mongoose";
import { TOKENS } from "../../../lib/DI/tokens.js";
import { PostRepository } from "../repository/post.repository.js";
import { PrivacyService } from "../../user/service/privacy.service.js";
import { CreatePostDto, DeletePostDto, GetFeedQueryDto, GetPostsQueryDto, GetUserPostsDto, UpdatePostDto } from "../dto/dto.js"; import { postErrors } from "../utils/error.js";

@injectable()
export class PostService {

    constructor(
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.PrivacyService) private readonly privacyService: PrivacyService,
    ) { }

    private pagination(query: GetPostsQueryDto) {
        const page = Math.max(Number(query.page) || 1, 1);
        const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
        return { page, limit, skip: (page - 1) * limit };
    }

    private assertId(id: string) {
        if (!isValidObjectId(id)) throw postErrors.invalidId();
    }

    private async getOwnedPost(userId: string, id: string) {
        this.assertId(id);
        const post = await this.postRepository.findActiveById(id);
        if (!post) throw postErrors.notFound();
        if (post.userId.toString() !== userId) throw postErrors.forbidden();
        return post;
    }

    async createPost(dto: CreatePostDto) {
        if (typeof dto?.content !== "string" || !dto.content.trim()) throw postErrors.emptyContent();
        return this.postRepository.create({
            content: dto.content,
            alowsComments: dto.alowsComments,
            userId: new Types.ObjectId(dto.userId),
        });
    }

    async getPostById(id: string, viewerId: string) {
        this.assertId(id);
        const post = await this.postRepository.findActiveById(id);
        if (!post) throw postErrors.notFound();

        // Private / blocked / deleted-author posts answer 404 so their existence is not revealed.
        const access = await this.privacyService.getContentAccess(viewerId, post.userId.toString());
        if (access !== "allowed") throw postErrors.notFound();
        return post;
    }

    async getPosts(query: GetFeedQueryDto) {
        const { page, limit, skip } = this.pagination(query);
        const { privateAllowedIds, hiddenIds } = await this.privacyService.getFeedVisibility(query.viewerId);
        const { posts, total } = await this.postRepository.findVisibleFeed(privateAllowedIds, hiddenIds, { skip, limit });
        return { posts, page, limit, total };
    }

    async getUserPosts(query: GetUserPostsDto) {
        this.assertId(query.userId);
        const { page, limit, skip } = this.pagination(query);
        const [posts, total] = await Promise.all([
            this.postRepository.findByUser(query.userId, { skip, limit }),
            this.postRepository.countByUser(query.userId),
        ]);
        return { posts, page, limit, total };
    }

    async updatePost(dto: UpdatePostDto) {
        await this.getOwnedPost(dto.userId, dto.postId);

        if (dto.content === undefined && dto.alowsComments === undefined) {
            throw postErrors.nothingToUpdate();
        }

        if (dto.content !== undefined && (typeof dto.content !== "string" || !dto.content.trim())) {
            throw postErrors.emptyContent();
        }

        return this.postRepository.update(
            { _id: dto.postId },
            {
                content: dto.content,
                alowsComments: dto.alowsComments
            },
            { new: true, runValidators: true }
        );
    }

    async deletePost(dto: DeletePostDto) {
        await this.getOwnedPost(dto.userId, dto.postId);
        await this.postRepository.update({ _id: dto.postId }, { isDeleted: true });
    }
}
