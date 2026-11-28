import { Router } from "express";
import authController from "./controller/auth.controller.js";

const authRouter = Router();

authRouter.post("/register", authController.register);
authRouter.post("/verify-otp", authController.verifyOTP);
authRouter.post("/send-otp", authController.sendOTP);


export default authRouter;