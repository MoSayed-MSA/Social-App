import { Gender } from "../../../lib/enums/enum.js";

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  gender: Gender;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface VerifyOTPDto {
  email: string;
  code: string;
}
export interface SendOTPDto {
  email: string;
}

export interface RefreshToken {
  refreshToken: string;
}

export interface ForgetPasswordDto {
  email: string;
  newPassword: string;
  confirmPassword: string;
  code: string;
}

export interface GoogleLoginDto {
  idToken: string;
}