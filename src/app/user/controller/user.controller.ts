import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/DI/tokens.js";
import { NextFunction, Request, Response } from "express";
import { UserService } from "../service/user.service.js";
import { FollowService } from "../service/follow.service.js";
import { FollowStatus } from "../../../lib/enums/enum.js";

type QueryValue = string | undefined;

@injectable()
export class UserController {
    constructor(
        @inject(TOKENS.UserService) private readonly userService: UserService,
        @inject(TOKENS.FollowService) private readonly followService: FollowService,
    ) { }

    createFriendRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const receiverId = req.body?.receiverId;
            await this.userService.createFriendRequest(userId, receiverId);
            return res.status(201).json({ success: true, message: "Friend request sent successfully." });

        } catch (error) {
            next(error);
        }
    }

    acceptRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const requestId = req.params.requestId as string;
            await this.userService.acceptRequest(userId, requestId);
            return res.status(200).json({ success: true, message: "Friend request accepted." });
        } catch (error) {
            next(error);
        }
    };

    declineRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.userId;
            const requestId = req.params.requestId as string;
            await this.userService.declineRequest(userId, requestId);
            return res.status(200).json({ success: true, message: "Friend request declined." });
        } catch (error) {
            next(error);
        }
    };

    // ---------- Profile ----------

    getMe = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.userService.getMyProfile(req.user!.userId);
            return res.status(200).json({ success: true, Data: user });
        } catch (error) {
            next(error);
        }
    };

    getProfile = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.userService.getUserProfile(req.user!.userId, req.params.id as string);
            return res.status(200).json({ success: true, Data: user });
        } catch (error) {
            next(error);
        }
    };

    updateMe = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.userService.updateProfile({
                userId: req.user!.userId,
                name: req.body?.name,
                bio: req.body?.bio,
                gender: req.body?.gender,
            });
            return res.status(200).json({ success: true, Data: user });
        } catch (error) {
            next(error);
        }
    };

    updateAvatar = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.userService.updateAvatar(req.user!.userId, req.file?.filename);
            return res.status(200).json({ success: true, Data: user });
        } catch (error) {
            next(error);
        }
    };

    deleteMe = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.userService.deleteAccount(req.user!.userId);
            res.clearCookie("access_token");
            res.clearCookie("refresh_token");
            return res.status(200).json({ success: true, message: "Account deleted successfully." });
        } catch (error) {
            next(error);
        }
    };

    // ---------- Settings ----------

    updatePrivacy = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.userService.updatePrivacy({
                userId: req.user!.userId,
                isPrivate: req.body?.isPrivate,
            });
            return res.status(200).json({ success: true, Data: data });
        } catch (error) {
            next(error);
        }
    };

    updateTwoStep = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.userService.updateTwoStep({
                userId: req.user!.userId,
                twoStepVerification: req.body?.twoStepVerification,
            });
            return res.status(200).json({ success: true, Data: data });
        } catch (error) {
            next(error);
        }
    };

    // ---------- Search & suggestions ----------

    search = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.userService.searchUsers(req.user!.userId, {
                q: req.query.q as QueryValue,
                page: req.query.page as QueryValue,
                limit: req.query.limit as QueryValue,
            });
            return res.status(200).json({ success: true, Data: data });
        } catch (error) {
            next(error);
        }
    };

    suggestions = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.userService.getSuggestions(req.user!.userId, req.query.limit as QueryValue);
            return res.status(200).json({ success: true, Data: data });
        } catch (error) {
            next(error);
        }
    };

    // ---------- Follow ----------

    follow = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { status } = await this.followService.follow(req.user!.userId, req.params.id as string);
            const message = status === FollowStatus.PENDING ? "Follow request sent." : "User followed successfully.";
            return res.status(201).json({ success: true, message, Data: { status } });
        } catch (error) {
            next(error);
        }
    };

    unfollow = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { wasPending } = await this.followService.unfollow(req.user!.userId, req.params.id as string);
            const message = wasPending ? "Follow request cancelled." : "User unfollowed successfully.";
            return res.status(200).json({ success: true, message });
        } catch (error) {
            next(error);
        }
    };

    getFollowers = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.followService.getFollowers({
                viewerId: req.user!.userId,
                targetId: req.params.id as string,
                page: req.query.page as QueryValue,
                limit: req.query.limit as QueryValue,
            });
            return res.status(200).json({ success: true, Data: data });
        } catch (error) {
            next(error);
        }
    };

    getFollowing = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.followService.getFollowing({
                viewerId: req.user!.userId,
                targetId: req.params.id as string,
                page: req.query.page as QueryValue,
                limit: req.query.limit as QueryValue,
            });
            return res.status(200).json({ success: true, Data: data });
        } catch (error) {
            next(error);
        }
    };

    getFollowRequests = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.followService.getFollowRequests(req.user!.userId, {
                page: req.query.page as QueryValue,
                limit: req.query.limit as QueryValue,
            });
            return res.status(200).json({ success: true, Data: data });
        } catch (error) {
            next(error);
        }
    };

    acceptFollowRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.followService.acceptFollowRequest(req.user!.userId, req.params.id as string);
            return res.status(200).json({ success: true, message: "Follow request accepted." });
        } catch (error) {
            next(error);
        }
    };

    declineFollowRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.followService.declineFollowRequest(req.user!.userId, req.params.id as string);
            return res.status(200).json({ success: true, message: "Follow request declined." });
        } catch (error) {
            next(error);
        }
    };
}
