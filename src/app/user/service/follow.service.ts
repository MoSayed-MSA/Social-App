import { inject, injectable } from "tsyringe";
import { isValidObjectId } from "mongoose";
import { TOKENS } from "../../../lib/DI/tokens.js";
import { FollowStatus } from "../../../lib/enums/enum.js";
import { RedisCacheProvider } from "../../../pkg/cache/redis.js";
import { UserRepository } from "../repository/user.repository.js";
import { FollowRepo } from "../repository/follow.repo.js";
import { BlockListRepo } from "../repository/block-list.repo.js";
import { PrivacyService } from "./privacy.service.js";
import { FollowListQueryDto, PaginationQueryDto } from "../dto/dto.js";
import { userErrors } from "../utils/error.js";
import { paginate } from "../utils/pagination.js";

const followingKey = (userId: string) => `following:${userId}`;
const followersKey = (userId: string) => `followers:${userId}`;

const isDuplicateKeyError = (error: unknown) =>
    typeof error === "object" && error !== null && (error as { code?: number }).code === 11000;

@injectable()
export class FollowService {
    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.FollowRepository) private readonly followRepository: FollowRepo,
        @inject(TOKENS.BlockListRepository) private readonly blockListRepository: BlockListRepo,
        @inject(TOKENS.PrivacyService) private readonly privacyService: PrivacyService,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider: RedisCacheProvider,
    ) { }

    private assertUserId(id: string) {
        if (!isValidObjectId(id)) throw userErrors.invalidId();
    }

    /**
     * Applies the side effects of a follow becoming active (or ceasing to be):
     * counters in MongoDB (the source of truth) and the Redis sets (a cache).
     */
    private async applyActiveFollow(followerId: string, followingId: string, delta: 1 | -1) {
        await Promise.all([
            this.userRepository.incrementCounters(followerId, { followingCount: delta }),
            this.userRepository.incrementCounters(followingId, { followersCount: delta }),
        ]);
        await this.syncCache(followerId, followingId, delta);
    }

    // Redis failures are logged, not thrown: the DB write already succeeded.
    private async syncCache(followerId: string, followingId: string, delta: 1 | -1) {
        try {
            if (delta === 1) {
                await Promise.all([
                    this.cacheProvider.sAdd(followingKey(followerId), followingId),
                    this.cacheProvider.sAdd(followersKey(followingId), followerId),
                ]);
            } else {
                await Promise.all([
                    this.cacheProvider.sRem(followingKey(followerId), followingId),
                    this.cacheProvider.sRem(followersKey(followingId), followerId),
                ]);
            }
        } catch (error) {
            console.error("Failed to sync follow cache:", (error as Error).message);
        }
    }

    async follow(userId: string, targetId: string) {
        this.assertUserId(targetId);
        if (userId === targetId) throw userErrors.selfFollow();

        const target = await this.userRepository.findActiveById(targetId);
        if (!target) throw userErrors.notFound();
        if (await this.blockListRepository.isBlockedBetween(userId, targetId)) throw userErrors.blocked();

        const existing = await this.followRepository.findRelation(userId, targetId);
        if (existing) {
            throw existing.status === FollowStatus.PENDING
                ? userErrors.followRequestPending()
                : userErrors.alreadyFollowing();
        }

        const status = target.isPrivate === true ? FollowStatus.PENDING : FollowStatus.ACTIVE;
        try {
            await this.followRepository.create({ followerId: userId, followingId: targetId, status });
        } catch (error) {
            // A concurrent request created the same follow between our check and insert.
            if (isDuplicateKeyError(error)) throw userErrors.alreadyFollowing();
            throw error;
        }

        if (status === FollowStatus.ACTIVE) await this.applyActiveFollow(userId, targetId, 1);
        return { status };
    }

    // Removes an active follow, or cancels a pending follow request.
    async unfollow(userId: string, targetId: string) {
        this.assertUserId(targetId);
        const existing = await this.followRepository.findRelation(userId, targetId);
        if (!existing) throw userErrors.notFollowing();

        const result = await this.followRepository.delete({ _id: existing._id });
        if (result.deletedCount === 1 && existing.status === FollowStatus.ACTIVE) {
            await this.applyActiveFollow(userId, targetId, -1);
        }
        return { wasPending: existing.status === FollowStatus.PENDING };
    }

    async getFollowRequests(userId: string, query: PaginationQueryDto) {
        const { page, limit, skip } = paginate(query);
        const [requests, total] = await Promise.all([
            this.followRepository.findPendingRequests(userId, { skip, limit }),
            this.followRepository.countPendingRequests(userId),
        ]);
        return {
            requests: requests
                .filter(r => r.followerId !== null)
                .map(r => ({ _id: r._id, user: r.followerId, createdAt: r.createdAt })),
            page, limit, total,
        };
    }

    private async getOwnPendingRequest(userId: string, requestId: string) {
        if (!isValidObjectId(requestId)) throw userErrors.invalidRequestId();
        const request = await this.followRepository.getOne({
            _id: requestId,
            followingId: userId,
            status: FollowStatus.PENDING,
        });
        if (!request) throw userErrors.followRequestNotFound();
        return request;
    }

    async acceptFollowRequest(userId: string, requestId: string) {
        const request = await this.getOwnPendingRequest(userId, requestId);
        // Conditional on still being pending so a double-accept only counts once.
        const updated = await this.followRepository.update(
            { _id: requestId, status: FollowStatus.PENDING },
            { status: FollowStatus.ACTIVE }
        );
        if (updated) await this.applyActiveFollow(request.followerId.toString(), userId, 1);
    }

    async declineFollowRequest(userId: string, requestId: string) {
        await this.getOwnPendingRequest(userId, requestId);
        await this.followRepository.delete({ _id: requestId, status: FollowStatus.PENDING });
    }

    // Called when an account switches Private -> Public.
    async approveAllPending(userId: string) {
        const followerIds = await this.followRepository.findPendingFollowerIds(userId);
        if (followerIds.length === 0) return 0;

        const approved = await this.followRepository.activatePending(userId, followerIds);
        if (approved === 0) return 0;

        await Promise.all([
            this.userRepository.incrementCounters(userId, { followersCount: approved }),
            this.userRepository.incrementCounters(followerIds, { followingCount: 1 }),
        ]);
        await Promise.all(followerIds.map(followerId => this.syncCache(followerId, userId, 1)));
        return approved;
    }

    // Shared visibility rules for the followers / following lists.
    private async assertCanViewConnections(viewerId: string, targetId: string) {
        this.assertUserId(targetId);
        const access = await this.privacyService.getContentAccess(viewerId, targetId);
        if (access === "notFound" || access === "blocked") throw userErrors.notFound();
        if (access === "private") throw userErrors.privateAccount();
    }

    async getFollowers(query: FollowListQueryDto) {
        await this.assertCanViewConnections(query.viewerId, query.targetId);
        const hidden = await this.blockListRepository.findBlockedUserIds(query.viewerId);
        const { page, limit, skip } = paginate(query);
        const [follows, total] = await Promise.all([
            this.followRepository.findFollowers(query.targetId, { skip, limit }, hidden),
            this.followRepository.countFollowers(query.targetId, hidden),
        ]);
        return { users: follows.map(f => f.followerId).filter(u => u !== null), page, limit, total };
    }

    async getFollowing(query: FollowListQueryDto) {
        await this.assertCanViewConnections(query.viewerId, query.targetId);
        const hidden = await this.blockListRepository.findBlockedUserIds(query.viewerId);
        const { page, limit, skip } = paginate(query);
        const [follows, total] = await Promise.all([
            this.followRepository.findFollowing(query.targetId, { skip, limit }, hidden),
            this.followRepository.countFollowing(query.targetId, hidden),
        ]);
        return { users: follows.map(f => f.followingId).filter(u => u !== null), page, limit, total };
    }
}
