import { injectable } from "tsyringe";
import { AbstractRepo, FindOptions } from "../../../lib/db/abstract.reop.js";
import { IPost } from "../../../lib/interface/post.interface.js";
import Post from "../model/post.model.js";

@injectable()
export class PostRepository extends AbstractRepo<IPost> {
    constructor() {
        super(Post)
    }

    async findActiveById(id: string) {
        return this.model.findOne({ _id: id, isDeleted: false })
    }

    async findFeed(options: FindOptions) {
        return this.find({ isDeleted: false }, options)
    }

    async countFeed() {
        return this.count({ isDeleted: false })
    }

    async findByUser(userId: string, options: FindOptions) {
        return this.find({ userId, isDeleted: false }, options)
    }

    async countByUser(userId: string) {
        return this.count({ userId, isDeleted: false })
    }
}
