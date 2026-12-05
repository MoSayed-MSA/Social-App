import { Types } from "mongoose";

export interface IFriendList {
    senderId: string | Types.ObjectId;
    receiverId: string | Types.ObjectId;
    createdAt?: Date;
}