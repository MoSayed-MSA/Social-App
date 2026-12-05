import { Types } from "mongoose";
import { injectable } from "tsyringe";
import { AbstractRepo, FindOptions } from "../../../lib/db/abstract.reop.js";
import { IPost } from "../../../lib/interface/post.interface.js";
import Post from "../model/post.model.js";
import User from "../../user/model/user.model.js";

const toObjectIds = (ids: string[]) => ids.map(id => new Types.ObjectId(id));

@injectable()
export class PostRepository extends AbstractRepo<IPost> {
    constructor() {
        super(Post)
    }

    async findActiveById(id: string) {
        return this.model.findOne({ _id: id, isDeleted: false })
    }

    /**
     * Feed visible to one viewer: active posts whose author is not deleted, not in `hiddenAuthorIds`,
     * and either public or listed in `privateAllowedIds` (the viewer, their follows and friends).
     */
    async findVisibleFeed(privateAllowedIds: string[], hiddenAuthorIds: string[], options: FindOptions) {
        const [result] = await this.model.aggregate<{ posts: IPost[]; total: { count: number }[] }>([
            { $match: { isDeleted: false, userId: { $nin: toObjectIds(hiddenAuthorIds) } } },
            {
                $lookup: {
                    from: User.collection.name,
                    localField: "userId",
                    foreignField: "_id",
                    pipeline: [{ $project: { isPrivate: 1, isDeleted: 1 } }],
                    as: "author",
                }
            },
            { $unwind: "$author" },
            {
                $match: {
                    "author.isDeleted": { $ne: true },
                    $or: [
                        { "author.isPrivate": { $ne: true } },
                        { userId: { $in: toObjectIds(privateAllowedIds) } },
                    ],
                }
            },
            { $project: { author: 0 } },
            {
                $facet: {
                    posts: [
                        { $sort: options.sort ?? { createdAt: -1, _id: -1 } },
                        { $skip: options.skip ?? 0 },
                        { $limit: options.limit ?? 10 },
                    ],
                    total: [{ $count: "count" }],
                }
            },
        ]);
        return { posts: result?.posts ?? [], total: result?.total[0]?.count ?? 0 };
    }

    async findByUser(userId: string, options: FindOptions) {
        return this.find({ userId, isDeleted: false }, options)
    }

    async countByUser(userId: string) {
        return this.count({ userId, isDeleted: false })
    }

    async incrementCommentsCount(postId: string, by: number) {
        return this.model.updateOne({ _id: postId }, { $inc: { commentsCount: by } })
    }
}
