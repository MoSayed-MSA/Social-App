import { Router } from "express";
import authController from "./controller/auth.controller.js";

const authRouter = Router();

authRouter.post("/register", authController.register);
authRouter.post("/verify-otp", authController.verifyOTP);
authRouter.post("/send-otp", authController.sendOTP);
authRouter.post("/login", authController.login);
authRouter.post("/refresh-token", authController.refreshAccessToken);
authRouter.post("/forget-password", authController.forgetPassword);
authRouter.post("/google-login", authController.loginWithGoogle);


export default authRouter;