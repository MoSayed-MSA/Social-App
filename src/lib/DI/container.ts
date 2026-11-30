import { container } from "tsyringe";
import { AuthService } from "../../app/auth/service/auth.service.js";
import { AuthController } from "../../app/auth/controller/auth.controller.js";
import { AuthRepository } from "../../app/auth/repository/auth.repository.js";
import { PostService } from "../../app/post/service/post.service.js";
import { PostController } from "../../app/post/controller/post.controller.js";
import { PostRepository } from "../../app/post/repository/post.repository.js";
import { TOKENS } from "./tokens.js";

container.registerSingleton(TOKENS.AuthService, AuthService)
container.registerSingleton(TOKENS.AuthRepository, AuthRepository)
container.registerSingleton(TOKENS.AuthController, AuthController)
container.registerSingleton(TOKENS.PostService, PostService)
container.registerSingleton(TOKENS.PostRepository, PostRepository)
container.registerSingleton(TOKENS.PostController, PostController)

export default container
