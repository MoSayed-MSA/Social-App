import { HydratedDocument } from "mongoose";
import { injectable } from "tsyringe";
import { AbstractRepo, FindOptions } from "../../../lib/db/abstract.reop.js";
import { IComment } from "../../../lib/interface/comment.interface.js";
import Comment from "../model/comment.model.js";

const AUTHOR_FIELDS = "name profilePic";

@injectable()
export class CommentRepository extends AbstractRepo<IComment> {
    constructor() {
        super(Comment)
    }

    // Not populated: callers compare `userId` for ownership checks.
    async findActiveById(id: string) {
        return this.model.findOne({ _id: id, isDeleted: false })
    }

    // Populates the author after ownership/visibility checks have read the raw `userId`.
    async populateAuthor(comment: HydratedDocument<IComment>) {
        return comment.populate("userId", AUTHOR_FIELDS)
    }

    // `excludeUserIds` hides comments written by those users (e.g. block-list relations).
    async findByPost(postId: string, options: FindOptions, excludeUserIds: string[] = []) {
        return this.model
            .find({ postId, isDeleted: false, userId: { $nin: excludeUserIds } })
            .sort(options.sort ?? { createdAt: -1 })
            .skip(options.skip ?? 0)
            .limit(options.limit ?? 10)
            .populate("userId", AUTHOR_FIELDS)
    }

    async countByPost(postId: string, excludeUserIds: string[] = []) {
        return this.count({ postId, isDeleted: false, userId: { $nin: excludeUserIds } })
    }
}
