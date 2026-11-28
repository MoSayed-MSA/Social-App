import { AppError } from "../../../pkg/error/error.js";

export const authErrors = {
  userExist: () => new AppError("user already exist", 409),
  userNotExist: () => new AppError("user is not exist", 404),
  userVerified: () => new AppError("You are already verified", 400),
  userNotVerified: () => new AppError("You are not verified yet", 400),
  userNotSignUp: () => new AppError("You need to sign up first", 400),
    otpNotMatch: () => new AppError("OTP does not match", 400),
};