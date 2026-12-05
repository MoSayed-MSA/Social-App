import { injectable } from "tsyringe";
import { AbstractRepo } from "../../../lib/db/abstract.reop.js";
import { IBlockList } from "../interface/blocklist.interface.js";
import BlockList from "../model/blocklist.model.js";

@injectable()
export class BlockListRepo extends AbstractRepo<IBlockList> {
    constructor() {
        super(BlockList)
    }

    // True if either user has blocked the other.
    async isBlockedBetween(userA: string, userB: string) {
        const block = await this.model.exists({
            $or: [
                { senderId: userA, blockedUserId: userB },
                { senderId: userB, blockedUserId: userA }
            ]
        });
        return block !== null;
    }

    // Ids of every user that `userId` has blocked or is blocked by.
    async findBlockedUserIds(userId: string) {
        const blocks = await this.model
            .find({ $or: [{ senderId: userId }, { blockedUserId: userId }] })
            .select("senderId blockedUserId")
            .lean();
        return blocks.map(b =>
            b.senderId.toString() === userId ? b.blockedUserId.toString() : b.senderId.toString()
        );
    }
}
