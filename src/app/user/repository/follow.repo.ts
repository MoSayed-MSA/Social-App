import { Types } from "mongoose";
import { injectable } from "tsyringe";
import { AbstractRepo, FindOptions } from "../../../lib/db/abstract.reop.js";
import { FollowStatus } from "../../../lib/enums/enum.js";
import { IFollow } from "../interface/follow.interface.js";
import Follow from "../model/follow.model.js";

import { LIST_USER_FIELDS } from "./user.repository.js";

const toObjectIds = (ids: string[]) => ids.map(id => new Types.ObjectId(id));

@injectable()
export class FollowRepo extends AbstractRepo<IFollow> {
    constructor() {
        super(Follow)
    }

    async findRelation(followerId: string, followingId: string) {
        return this.model.findOne({ followerId, followingId })
    }

    async isActiveFollower(followerId: string, followingId: string) {
        const follow = await this.model.exists({ followerId, followingId, status: FollowStatus.ACTIVE });
        return follow !== null;
    }

    // Ids of users that `userId` follows. Pass a status to restrict, omit for active + pending.
    async findFollowingIds(userId: string, status?: FollowStatus) {
        const filter = status ? { followerId: userId, status } : { followerId: userId };
        const follows = await this.model.find(filter).select("followingId").lean();
        return follows.map(f => f.followingId.toString());
    }

    async findFollowers(userId: string, options: FindOptions, excludeUserIds: string[] = []) {
        return this.model
            .find({ followingId: userId, status: FollowStatus.ACTIVE, followerId: { $nin: excludeUserIds } })
            .sort({ createdAt: -1 })
            .skip(options.skip ?? 0)
            .limit(options.limit ?? 10)
            .populate({ path: "followerId", select: LIST_USER_FIELDS, match: { isDeleted: false } })
            .lean()
    }

    async countFollowers(userId: string, excludeUserIds: string[] = []) {
        return this.count({ followingId: userId, status: FollowStatus.ACTIVE, followerId: { $nin: excludeUserIds } })
    }

    async findFollowing(userId: string, options: FindOptions, excludeUserIds: string[] = []) {
        return this.model
            .find({ followerId: userId, status: FollowStatus.ACTIVE, followingId: { $nin: excludeUserIds } })
            .sort({ createdAt: -1 })
            .skip(options.skip ?? 0)
            .limit(options.limit ?? 10)
            .populate({ path: "followingId", select: LIST_USER_FIELDS, match: { isDeleted: false } })
            .lean()
    }

    async countFollowing(userId: string, excludeUserIds: string[] = []) {
        return this.count({ followerId: userId, status: FollowStatus.ACTIVE, followingId: { $nin: excludeUserIds } })
    }

    async findPendingRequests(userId: string, options: FindOptions) {
        return this.model
            .find({ followingId: userId, status: FollowStatus.PENDING })
            .sort({ createdAt: -1 })
            .skip(options.skip ?? 0)
            .limit(options.limit ?? 10)
            .populate({ path: "followerId", select: LIST_USER_FIELDS, match: { isDeleted: false } })
            .lean()
    }

    async countPendingRequests(userId: string) {
        return this.count({ followingId: userId, status: FollowStatus.PENDING })
    }

    async findPendingFollowerIds(userId: string) {
        const follows = await this.model
            .find({ followingId: userId, status: FollowStatus.PENDING })
            .select("followerId")
            .lean();
        return follows.map(f => f.followerId.toString());
    }

    // Flips the given pending requests to active; returns how many were actually changed.
    async activatePending(followingId: string, followerIds: string[]) {
        const result = await this.model.updateMany(
            { followingId, followerId: { $in: followerIds }, status: FollowStatus.PENDING },
            { status: FollowStatus.ACTIVE }
        );
        return result.modifiedCount;
    }

    // Users followed (actively) by the users in `viaUserIds`, ranked by how many of them follow each.
    async findMutualCandidates(viaUserIds: string[], excludeUserIds: string[], limit: number) {
        if (viaUserIds.length === 0) return [];
        return this.model.aggregate<{ _id: Types.ObjectId; mutualCount: number }>([
            {
                $match: {
                    followerId: { $in: toObjectIds(viaUserIds) },
                    followingId: { $nin: toObjectIds(excludeUserIds) },
                    status: FollowStatus.ACTIVE,
                }
            },
            { $group: { _id: "$followingId", mutualCount: { $sum: 1 } } },
            { $sort: { mutualCount: -1, _id: -1 } },
            { $limit: limit },
        ]);
    }
}
