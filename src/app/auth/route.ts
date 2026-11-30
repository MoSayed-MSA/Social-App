import { Router } from "express";
import container from "../../lib/DI/container.js"
import { AuthController } from "./controller/auth.controller.js";
import { TOKENS } from "../../lib/DI/tokens.js";
const authRouter = Router();


const authController = container.resolve<AuthController>(TOKENS.AuthController)

authRouter.post("/register", authController.register);
authRouter.post("/verify-otp", authController.verifyOTP);
authRouter.post("/send-otp", authController.sendOTP);
authRouter.post("/login", authController.login);
authRouter.post("/refresh-token", authController.refreshAccessToken);
authRouter.post("/forget-password", authController.forgetPassword);
authRouter.post("/google-login", authController.loginWithGoogle);


export default authRouter;