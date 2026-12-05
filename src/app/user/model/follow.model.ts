import { model, Schema } from "mongoose";
import { FollowStatus } from "../../../lib/enums/enum.js";
import { IFollow } from "../interface/follow.interface.js";

const schema = new Schema<IFollow>(
  {
    followerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    followingId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: FollowStatus,
      default: FollowStatus.ACTIVE,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

schema.index({ followerId: 1, followingId: 1 }, { unique: true });
// Lists of a user's followers / incoming follow requests.
schema.index({ followingId: 1, status: 1, createdAt: -1 });

const Follow = model<IFollow>("Follow", schema);

export default Follow;
