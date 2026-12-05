import { Gender, Provider } from "../../../lib/enums/enum.js";

export interface IUser {
    name: string;
    email: string;
    password?: string;
    gender: Gender
    Provider: Provider
    isVerified?: boolean;
    twoStepVerification?: boolean;
    isDeleted?: boolean;
    profilePic?: string;
    bio?: string;
    isPrivate?: boolean;
    followersCount?: number;
    followingCount?: number;
    createdAt?: Date;
    updatedAt?: Date;
}
