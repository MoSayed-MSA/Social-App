import { Types } from "mongoose";

export interface IBlockList {
    senderId: string | Types.ObjectId;
    blockedUserId: string | Types.ObjectId;
    createdAt?: Date;
}