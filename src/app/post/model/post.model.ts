import { model, Schema } from "mongoose";
import { IPost } from "../../../lib/interface/post.interface.js";

const schema = new Schema<IPost>({
    content: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 200
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    commentsCount: { type: Number, default: 0 },
    reactionsCount: { type: Number, default: 0 },
    alowsComments: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false }
}, { timestamps: true })

schema.index({ userId: 1, createdAt: -1 })

const Post = model<IPost>("Post", schema)

export default Post;
