import { Schema, model } from "mongoose";
import { Gender, Provider } from "../../../lib/enums/enum.js";
import { IUser } from "../interface/user.interface.js";



const userSchema = new Schema<IUser>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: {
        type: String,
        required: function (this) {
            return this.Provider === Provider.LOCAL;
        }
    },
    gender: { type: String, enum: Gender, required: true },
    Provider: { type: String, enum: Provider, required: true },
    isVerified: { type: Boolean, default: false },
    twoStepVerification: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    profilePic: { type: String },
    bio: { type: String, trim: true, maxlength: 160 },
    isPrivate: { type: Boolean, default: false },
    followersCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
}, { timestamps: true });

// Supports name lookups for user search.
userSchema.index({ name: 1 });

const User = model<IUser>("User", userSchema);

export default User;