import { Types } from "mongoose";
import { FollowStatus } from "../../../lib/enums/enum.js";

export interface IFollow {
    followerId: string | Types.ObjectId;
    followingId: string | Types.ObjectId;
    status?: FollowStatus;
    createdAt?: Date;
}
