import { model, Schema } from "mongoose";
import { IFriendRequest } from "../interface/request.interface.js";


const schema = new Schema<IFriendRequest>(
    {
        senderId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        receiverId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);

schema.index({ senderId: 1, receiverId: 1 }, { unique: true });

const friendRequest = model<IFriendRequest>("FriendRequest", schema);

export default friendRequest;