import { model, Schema } from "mongoose";
import { IBlockList } from "../interface/blocklist.interface.js";


const schema = new Schema<IBlockList>(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    blockedUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

schema.index({ senderId: 1, blockedUserId: 1 }, { unique: true });

const BlockList = model<IBlockList>("BlockList", schema);

export default BlockList;