import { container } from "tsyringe";
import { AuthService } from "../../app/auth/service/auth.service.js";
import { AuthController } from "../../app/auth/controller/auth.controller.js";
import { AuthRepository } from "../../app/auth/repository/auth.repository.js";
import { TOKENS } from "./tokens.js";

container.registerSingleton(TOKENS.AuthService, AuthService)
container.registerSingleton(TOKENS.AuthRepository, AuthRepository)
container.registerSingleton(TOKENS.AuthController, AuthController)

export default container


