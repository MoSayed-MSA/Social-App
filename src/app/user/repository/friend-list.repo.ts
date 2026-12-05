import { injectable } from "tsyringe";
import { AbstractRepo } from "../../../lib/db/abstract.reop.js";
import { IFriendList } from "../interface/friend-list.interface.js";
import FriendList from "../model/friend-list.model.js";

@injectable()
export class FriendListRepo extends AbstractRepo<IFriendList> {
    constructor() {
        super(FriendList)
    }

    async areFriends(userA: string, userB: string) {
        const friendship = await this.model.exists({
            $or: [
                { senderId: userA, receiverId: userB },
                { senderId: userB, receiverId: userA }
            ]
        });
        return friendship !== null;
    }

    async findFriendIds(userId: string) {
        const friendships = await this.model
            .find({ $or: [{ senderId: userId }, { receiverId: userId }] })
            .select("senderId receiverId")
            .lean();
        return friendships.map(f =>
            f.senderId.toString() === userId ? f.receiverId.toString() : f.senderId.toString()
        );
    }
}
