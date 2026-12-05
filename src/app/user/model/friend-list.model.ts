import { model, Schema } from "mongoose";
import { IFriendList } from "../interface/friend-list.interface.js";


const schema = new Schema<IFriendList>(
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

const FriendList = model<IFriendList>("FriendList", schema);

export default FriendList;