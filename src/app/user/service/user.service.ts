import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/DI/tokens.js";
import { UserRepository } from "../repository/user.repository.js";
import { BlockListRepo } from "../repository/block-list.repo.js";
import { FriendRequestRepo } from "../repository/friend-request.repo.js";
import { FriendListRepo } from "../repository/friend-list.repo.js";
import { AppError } from "../../../pkg/error/error.js";
import { RedisCacheProvider } from "../../../pkg/cache/redis.js";
import { isValidObjectId } from "mongoose";
import { FollowStatus, Gender } from "../../../lib/enums/enum.js";
import { FollowRepo } from "../repository/follow.repo.js";
import { PrivacyService } from "./privacy.service.js";
import { FollowService } from "./follow.service.js";
import { SearchUsersQueryDto, UpdatePrivacyDto, UpdateProfileDto, UpdateTwoStepDto } from "../dto/dto.js";
import { IUser } from "../interface/user.interface.js";
import { userErrors } from "../utils/error.js";
import { paginate } from "../utils/pagination.js";

const NAME_MAX_LENGTH = 50;
const BIO_MAX_LENGTH = 160;
const SEARCH_MAX_LENGTH = 50;

@injectable()
export class UserService {
    constructor(@inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.BlockListRepository) private readonly blockListRepository: BlockListRepo,
        @inject(TOKENS.FriendRequestRepository) private readonly friendRequestRepository: FriendRequestRepo,
        @inject(TOKENS.FriendListRepository) private readonly friendListRepository: FriendListRepo,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider: RedisCacheProvider,
        @inject(TOKENS.FollowRepository) private readonly followRepository: FollowRepo,
        @inject(TOKENS.PrivacyService) private readonly privacyService: PrivacyService,
        @inject(TOKENS.FollowService) private readonly followService: FollowService,
    ) { }

    async createFriendRequest(userId: string, receiverId: string) {
        if (typeof receiverId !== "string" || !isValidObjectId(receiverId)) {
            throw new AppError("Invalid receiver id", 400);
        }
        if (userId === receiverId) {
            throw new AppError("You cannot send a friend request to yourself", 400);
        }

        // check receiver exists
        const receiver = await this.userRepository.getOne({ _id: receiverId, isDeleted: false });
        if (!receiver) throw new AppError("User not found", 404);

        // check if already friends
        const key = `friends:${userId}`;
        const isFriend: number = await this.cacheProvider.sIsMember(key, receiverId);
        if (isFriend) throw new AppError('Already friends', 400);

        // check blocklist
        const isBlocked = await this.blockListRepository.isBlockedBetween(userId, receiverId);
        if (isBlocked) {
            throw new AppError("User is blocked. Cannot send friend request.", 403);
        }

        // check if friend request already Sent
        const request = await this.friendRequestRepository.getOne({
            $or: [
                { senderId: userId, receiverId: receiverId },
                { senderId: receiverId, receiverId: userId }
            ]
        })
        if (request) {
            throw new AppError("Friend request already sent.", 400);
        }

        // create friend request
        await this.friendRequestRepository.create({
            senderId: userId,
            receiverId: receiverId
        });
    }

    async acceptRequest(userId: string, requestId: string){
        if (!isValidObjectId(requestId)) {
            throw new AppError("Invalid request id", 400);
        }

        // get request data
        const friendRequest = await this.friendRequestRepository.getOne({ _id: requestId });
        if (!friendRequest) {
            throw new AppError("Friend request not found", 404);
        }

        // check receiver id
        if (friendRequest.receiverId.toString() !== userId) {
            throw new AppError("Not allowed to accept this request", 403);
        }

        const senderId = friendRequest.senderId.toString();

        // remove friend request from DB
        await this.friendRequestRepository.delete({ _id: requestId });

        // add users to friend list
        await this.friendListRepository.create({
            senderId: senderId,
            receiverId: userId
        });

        // update user friends in Redis cache
        const key1 = `friends:${userId}`;
        const key2 = `friends:${senderId}`;
        await Promise.all([
            this.cacheProvider.sAdd(key1, senderId),
            this.cacheProvider.sAdd(key2, userId),
        ]);
    }

    async declineRequest(userId: string, requestId: string) {
        if (!isValidObjectId(requestId)) {
            throw new AppError("Invalid request id", 400);
        }

        // get request data
        const friendRequest = await this.friendRequestRepository.getOne({ _id: requestId });
        if (!friendRequest) {
            throw new AppError("Friend request not found", 404);
        }

        // only the receiver can decline the request
        if (friendRequest.receiverId.toString() !== userId) {
            throw new AppError("Not allowed to decline this request", 403);
        }

        // remove friend request from DB (no friendship created, no cache update)
        await this.friendRequestRepository.delete({ _id: requestId });
    }

    // ---------- Profile ----------

    async getMyProfile(userId: string) {
        const user = await this.userRepository.findOwnProfile(userId);
        if (!user) throw userErrors.notFound();
        return user;
    }

    async getUserProfile(viewerId: string, targetId: string) {
        if (!isValidObjectId(targetId)) throw userErrors.invalidId();
        if (viewerId === targetId) return this.getMyProfile(viewerId);

        const access = await this.privacyService.getContentAccess(viewerId, targetId);
        // Blocked users get the same answer as a missing one, so a block is not revealed.
        if (access === "notFound" || access === "blocked") throw userErrors.notFound();

        const profile = await this.userRepository.findPublicProfile(targetId);
        if (!profile) throw userErrors.notFound();

        const relation = await this.followRepository.findRelation(viewerId, targetId);
        const followStatus = relation?.status ?? null;

        if (access === "private") {
            return {
                _id: profile._id,
                name: profile.name,
                profilePic: profile.profilePic,
                bio: profile.bio,
                isPrivate: true,
                followStatus,
            };
        }
        return { ...profile.toObject(), followStatus };
    }

    async updateProfile(dto: UpdateProfileDto) {
        const data: Partial<IUser> = {};

        if (dto.name !== undefined) {
            if (typeof dto.name !== "string" || !dto.name.trim()) throw userErrors.invalidField("name", "must be a non-empty string");
            if (dto.name.trim().length > NAME_MAX_LENGTH) throw userErrors.invalidField("name", `must be at most ${NAME_MAX_LENGTH} characters`);
            data.name = dto.name.trim();
        }
        if (dto.bio !== undefined) {
            if (typeof dto.bio !== "string") throw userErrors.invalidField("bio", "must be a string");
            if (dto.bio.trim().length > BIO_MAX_LENGTH) throw userErrors.invalidField("bio", `must be at most ${BIO_MAX_LENGTH} characters`);
            data.bio = dto.bio.trim();
        }
        if (dto.gender !== undefined) {
            if (!Object.values(Gender).includes(dto.gender)) {
                throw userErrors.invalidField("gender", `must be one of: ${Object.values(Gender).join(", ")}`);
            }
            data.gender = dto.gender;
        }
        if (Object.keys(data).length === 0) throw userErrors.nothingToUpdate();

        const user = await this.userRepository.updateOwnProfile(dto.userId, data);
        if (!user) throw userErrors.notFound();
        return user;
    }

    async updateAvatar(userId: string, filename: string | undefined) {
        if (!filename) throw userErrors.fileRequired();
        const user = await this.userRepository.updateOwnProfile(userId, { profilePic: `/uploads/${filename}` });
        if (!user) throw userErrors.notFound();
        return user;
    }

    async deleteAccount(userId: string) {
        const user = await this.userRepository.update({ _id: userId, isDeleted: false }, { isDeleted: true });
        if (!user) throw userErrors.notFound();
    }

    // ---------- Settings ----------

    async updatePrivacy(dto: UpdatePrivacyDto) {
        if (typeof dto.isPrivate !== "boolean") throw userErrors.invalidField("isPrivate", "must be a boolean");

        const before = await this.userRepository.findActiveById(dto.userId);
        if (!before) throw userErrors.notFound();

        await this.userRepository.update({ _id: dto.userId }, { isPrivate: dto.isPrivate });

        // Private -> Public: nobody is gated any more, so pending requests become active follows.
        const approvedRequests = before.isPrivate === true && dto.isPrivate === false
            ? await this.followService.approveAllPending(dto.userId)
            : 0;

        return { isPrivate: dto.isPrivate, approvedRequests };
    }

    async updateTwoStep(dto: UpdateTwoStepDto) {
        if (typeof dto.twoStepVerification !== "boolean") {
            throw userErrors.invalidField("twoStepVerification", "must be a boolean");
        }
        const user = await this.userRepository.updateOwnProfile(dto.userId, { twoStepVerification: dto.twoStepVerification });
        if (!user) throw userErrors.notFound();
        return { twoStepVerification: user.twoStepVerification };
    }

    // ---------- Search & suggestions ----------

    async searchUsers(userId: string, query: SearchUsersQueryDto) {
        const q = typeof query.q === "string" ? query.q.trim() : "";
        if (!q) throw userErrors.searchQueryRequired();
        if (q.length > SEARCH_MAX_LENGTH) throw userErrors.invalidField("q", `must be at most ${SEARCH_MAX_LENGTH} characters`);

        const blocked = await this.blockListRepository.findBlockedUserIds(userId);
        const excluded = [userId, ...blocked];
        const { page, limit, skip } = paginate(query);
        const [users, total] = await Promise.all([
            this.userRepository.search(q, excluded, { skip, limit }),
            this.userRepository.countSearch(q, excluded),
        ]);
        return { users, page, limit, total };
    }

    async getSuggestions(userId: string, limitInput?: string | number) {
        const { limit } = paginate({ limit: limitInput });

        const [blocked, followingAny, followingActive, friends] = await Promise.all([
            this.blockListRepository.findBlockedUserIds(userId),
            this.followRepository.findFollowingIds(userId),
            this.followRepository.findFollowingIds(userId, FollowStatus.ACTIVE),
            this.friendListRepository.findFriendIds(userId),
        ]);
        const excluded = [...new Set([userId, ...blocked, ...followingAny, ...friends])];

        // 1) People followed by the people I follow / my friends, ranked by mutual count.
        const via = [...new Set([...followingActive, ...friends])];
        const candidates = await this.followRepository.findMutualCandidates(via, excluded, limit * 2);
        const mutualCount = new Map(candidates.map(c => [c._id.toString(), c.mutualCount]));
        const mutualUsers = (await this.userRepository.findListableByIds([...mutualCount.keys()]))
            .map(u => ({ ...u.toObject(), mutualCount: mutualCount.get(u._id.toString()) ?? 0 }))
            .sort((a, b) => b.mutualCount - a.mutualCount)
            .slice(0, limit);

        // 2) Fill the rest with recently active users.
        const remaining = limit - mutualUsers.length;
        const recentUsers = remaining > 0
            ? (await this.userRepository.findRecentlyActive(
                [...excluded, ...mutualUsers.map(u => u._id.toString())],
                remaining
            )).map(u => ({ ...u.toObject(), mutualCount: 0 }))
            : [];

        return { users: [...mutualUsers, ...recentUsers] };
    }
}
