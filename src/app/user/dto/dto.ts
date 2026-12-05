import { Gender } from "../../../lib/enums/enum.js";

export interface PaginationQueryDto {
    page?: string | number;
    limit?: string | number;
}

export interface UpdateProfileDto {
    userId: string;
    name?: string;
    bio?: string;
    gender?: Gender;
    profilePic?: string;
}

export interface UpdatePrivacyDto {
    userId: string;
    isPrivate: boolean;
}

export interface UpdateTwoStepDto {
    userId: string;
    twoStepVerification: boolean;
}

export interface SearchUsersQueryDto extends PaginationQueryDto {
    q?: string;
}

export interface FollowListQueryDto extends PaginationQueryDto {
    viewerId: string;
    targetId: string;
}
