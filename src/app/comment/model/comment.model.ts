import { model, Schema } from "mongoose";
import { IComment } from "../../../lib/interface/comment.interface.js";

export const COMMENT_MAX_LENGTH = 500;

const schema = new Schema<IComment>({
    content: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: COMMENT_MAX_LENGTH
    },
    postId: {
        type: Schema.Types.ObjectId,
        ref: "Post",
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    isDeleted: { type: Boolean, default: false }
}, { timestamps: true })

schema.index({ postId: 1, createdAt: -1 })

const Comment = model<IComment>("Comment", schema)

export default Comment;
