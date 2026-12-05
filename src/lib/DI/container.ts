import { container } from "tsyringe";
import { AuthService } from "../../app/auth/service/auth.service.js";
import { AuthController } from "../../app/auth/controller/auth.controller.js";
import { AuthRepository } from "../../app/auth/repository/auth.repository.js";
import { PostService } from "../../app/post/service/post.service.js";
import { PostController } from "../../app/post/controller/post.controller.js";
import { PostRepository } from "../../app/post/repository/post.repository.js";
import { TOKENS } from "./tokens.js";
import { UserRepository } from "../../app/user/repository/user.repository.js";
import { BlockListRepo } from "../../app/user/repository/block-list.repo.js";
import { FriendRequestRepo } from "../../app/user/repository/friend-request.repo.js";
import { FriendListRepo } from "../../app/user/repository/friend-list.repo.js";
import { cacheProvider } from "../cache/init.js";
import { UserController } from "../../app/user/controller/user.controller.js";
import { UserService } from "../../app/user/service/user.service.js";
import { FollowRepo } from "../../app/user/repository/follow.repo.js";
import { FollowService } from "../../app/user/service/follow.service.js";
import { PrivacyService } from "../../app/user/service/privacy.service.js";
import { CommentRepository } from "../../app/comment/repository/comment.repository.js";
import { CommentService } from "../../app/comment/service/comment.service.js";
import { CommentController } from "../../app/comment/controller/comment.controller.js";

container.registerSingleton(TOKENS.AuthService, AuthService)
container.registerSingleton(TOKENS.PostService, PostService)
container.registerSingleton(TOKENS.UserService, UserService)
container.registerSingleton(TOKENS.CommentService, CommentService)
container.registerSingleton(TOKENS.FollowService, FollowService)
container.registerSingleton(TOKENS.PrivacyService, PrivacyService)
    
container.registerSingleton(TOKENS.UserRepository, UserRepository)
container.registerSingleton(TOKENS.AuthRepository, AuthRepository)
container.registerSingleton(TOKENS.PostRepository, PostRepository)
container.registerSingleton(TOKENS.BlockListRepository, BlockListRepo)
container.registerSingleton(TOKENS.FriendRequestRepository, FriendRequestRepo)
container.registerSingleton(TOKENS.FriendListRepository, FriendListRepo)
container.registerSingleton(TOKENS.CommentRepository, CommentRepository)
container.registerSingleton(TOKENS.FollowRepository, FollowRepo)


container.registerSingleton(TOKENS.AuthController, AuthController)
container.registerSingleton(TOKENS.PostController, PostController)
container.registerSingleton(TOKENS.UserController, UserController)
container.registerSingleton(TOKENS.CommentController, CommentController)

container.registerInstance(TOKENS.CacheProvider, cacheProvider);

export default container
