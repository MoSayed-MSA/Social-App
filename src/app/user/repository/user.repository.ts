import { Types } from "mongoose";
import { injectable } from "tsyringe";
import { AbstractRepo, FindOptions } from "../../../lib/db/abstract.reop.js";
import User from "../model/user.model.js";
import { IUser } from "../interface/user.interface.js";

// Fields other users may see on a profile or in a list (no email, password or account flags).
export const PUBLIC_PROFILE_FIELDS = "name profilePic bio gender isPrivate followersCount followingCount createdAt";
export const LIST_USER_FIELDS = "name profilePic bio isPrivate";

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

@injectable()
export class UserRepository extends AbstractRepo<IUser> {
    constructor() {
        super(User)
    }
    async findByEmail(email: string) {
        return User.findOne({ email });
    }
    async getAllUsers() {
        return User.find({ isDeleted: false })
    }

    async findActiveById(id: string) {
        return this.model.findOne({ _id: id, isDeleted: false })
    }

    // The owner's own view: everything except the password hash.
    async findOwnProfile(id: string) {
        return this.model.findOne({ _id: id, isDeleted: false }).select("-password")
    }

    async findPublicProfile(id: string) {
        return this.model.findOne({ _id: id, isDeleted: false }).select(PUBLIC_PROFILE_FIELDS)
    }

    async updateOwnProfile(id: string, data: Partial<IUser>) {
        return this.model
            .findOneAndUpdate({ _id: id, isDeleted: false }, data, { returnDocument: "after", runValidators: true })
            .select("-password")
    }

    async incrementCounters(id: string | string[], counters: { followersCount?: number; followingCount?: number }) {
        const filter = Array.isArray(id) ? { _id: { $in: id } } : { _id: id };
        return this.model.updateMany(filter, { $inc: counters })
    }

    private searchFilter(query: string, excludeUserIds: string[]) {
        const pattern = new RegExp(escapeRegex(query), "i");
        return {
            _id: { $nin: excludeUserIds },
            isDeleted: false,
            isVerified: true,
            $or: [{ name: pattern }, { email: pattern }],
        };
    }

    async search(query: string, excludeUserIds: string[], options: FindOptions) {
        return this.model
            .find(this.searchFilter(query, excludeUserIds))
            .select(LIST_USER_FIELDS)
            .sort({ name: 1, _id: 1 })
            .skip(options.skip ?? 0)
            .limit(options.limit ?? 10)
    }

    async countSearch(query: string, excludeUserIds: string[]) {
        return this.count(this.searchFilter(query, excludeUserIds))
    }

    // Active, verified users among `ids` (order not guaranteed).
    async findListableByIds(ids: string[]) {
        return this.model
            .find({ _id: { $in: ids.map(id => new Types.ObjectId(id)) }, isDeleted: false, isVerified: true })
            .select(LIST_USER_FIELDS)
    }

    async findRecentlyActive(excludeUserIds: string[], limit: number) {
        return this.model
            .find({ _id: { $nin: excludeUserIds }, isDeleted: false, isVerified: true })
            .select(LIST_USER_FIELDS)
            .sort({ updatedAt: -1 })
            .limit(limit)
    }
}
