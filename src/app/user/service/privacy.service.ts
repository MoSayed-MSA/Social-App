import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/DI/tokens.js";
import { FollowStatus } from "../../../lib/enums/enum.js";
import { UserRepository } from "../repository/user.repository.js";
import { BlockListRepo } from "../repository/block-list.repo.js";
import { FollowRepo } from "../repository/follow.repo.js";
import { FriendListRepo } from "../repository/friend-list.repo.js";

/**
 * - "allowed":  viewer may see the owner's content
 * - "notFound": owner does not exist or is soft-deleted
 * - "blocked":  either user has blocked the other
 * - "private":  owner is private and viewer is neither an active follower nor a friend
 */
export type ContentAccess = "allowed" | "notFound" | "blocked" | "private";

export interface FeedVisibility {
    // Authors whose posts the viewer may see even if their account is private.
    privateAllowedIds: string[];
    // Authors hidden from the viewer entirely (block-list in either direction).
    hiddenIds: string[];
}

@injectable()
export class PrivacyService {
    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.BlockListRepository) private readonly blockListRepository: BlockListRepo,
        @inject(TOKENS.FollowRepository) private readonly followRepository: FollowRepo,
        @inject(TOKENS.FriendListRepository) private readonly friendListRepository: FriendListRepo,
    ) { }

    async isBlockedBetween(userA: string, userB: string) {
        return this.blockListRepository.isBlockedBetween(userA, userB);
    }

    // Active follower or friend: the relations that unlock a private account.
    async isApprovedViewer(viewerId: string, ownerId: string) {
        const [follows, friends] = await Promise.all([
            this.followRepository.isActiveFollower(viewerId, ownerId),
            this.friendListRepository.areFriends(viewerId, ownerId),
        ]);
        return follows || friends;
    }

    async getContentAccess(viewerId: string, ownerId: string): Promise<ContentAccess> {
        const owner = await this.userRepository.findActiveById(ownerId);
        if (!owner) return "notFound";
        if (viewerId === ownerId) return "allowed";
        if (await this.isBlockedBetween(viewerId, ownerId)) return "blocked";
        if (owner.isPrivate !== true) return "allowed";
        return (await this.isApprovedViewer(viewerId, ownerId)) ? "allowed" : "private";
    }

    async getFeedVisibility(viewerId: string): Promise<FeedVisibility> {
        const [following, friends, hiddenIds] = await Promise.all([
            this.followRepository.findFollowingIds(viewerId, FollowStatus.ACTIVE),
            this.friendListRepository.findFriendIds(viewerId),
            this.blockListRepository.findBlockedUserIds(viewerId),
        ]);
        return { privateAllowedIds: [viewerId, ...following, ...friends], hiddenIds };
    }
}
