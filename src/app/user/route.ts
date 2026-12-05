import { Router } from "express";
import container from "../../lib/DI/container.js";
import { TOKENS } from "../../lib/DI/tokens.js";
import { guard } from "../../lib/middleware/guard.js";
import { uploadSingleFile } from "../../pkg/uploadFiles/multer.js";
import { UserController } from "./controller/user.controller.js";

const userController = container.resolve<UserController>(TOKENS.UserController);

const userRouter = Router();

userRouter.use(guard);

// Friend requests
userRouter.post("/friend-request", userController.createFriendRequest);
userRouter.patch("/friend-request/:requestId/accept", userController.acceptRequest);
userRouter.patch("/friend-request/:requestId/decline", userController.declineRequest);

// Own profile (static paths must be declared before "/:id")
userRouter.get("/me", userController.getMe);
userRouter.patch("/me", userController.updateMe);
userRouter.patch("/me/avatar", uploadSingleFile("profilePic"), userController.updateAvatar);
userRouter.delete("/me", userController.deleteMe);

// Settings
userRouter.patch("/settings/privacy", userController.updatePrivacy);
userRouter.patch("/settings/two-step", userController.updateTwoStep);

// Search & suggestions
userRouter.get("/search", userController.search);
userRouter.get("/suggestions", userController.suggestions);

// Incoming follow requests (for private accounts)
userRouter.get("/follow-requests", userController.getFollowRequests);
userRouter.patch("/follow-requests/:id/accept", userController.acceptFollowRequest);
userRouter.patch("/follow-requests/:id/decline", userController.declineFollowRequest);

// Other users
userRouter.get("/:id", userController.getProfile);
userRouter.post("/:id/follow", userController.follow);
userRouter.delete("/:id/unfollow", userController.unfollow);
userRouter.get("/:id/followers", userController.getFollowers);
userRouter.get("/:id/following", userController.getFollowing);

export default userRouter;
