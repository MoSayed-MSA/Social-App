import { Request, Response, NextFunction } from "express";
import { AuthService } from "../service/auth.service.js";
import { timeToMS } from "../../../pkg/utails/time.js";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/DI/tokens.js";

@injectable()
export class AuthController {

  constructor(@inject(TOKENS.AuthService) private readonly authService: AuthService) {

  }

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.authService.register(req.body);
      return res.status(201).json({
        success: true,
        Data: user
      })
    } catch (error) {
      next(error)
    }
  };

  verifyOTP = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.authService.verifyOTP(req.body);
      return res.status(200).json({
        success: true,
        Data: user
      })
    } catch (error) {
      next(error)
    }
  }

  sendOTP = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.authService.send0tp(req.body);
      return res.status(200).json({
        success: true,
        Data: user
      })
    } catch (error) {
      next(error)
    }
  }

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tokens = await this.authService.login(req.body);

      res.cookie("access_token", tokens!.accessToken, {
        httpOnly: true,
        maxAge: timeToMS(1, 'h'),
      });
      res.cookie("refresh_token", tokens!.refreshToken, {
        httpOnly: true,
        maxAge: timeToMS(7, 'day'),
        path: '/api/auth/refresh-token'
      });

      return res.status(200).json({
        success: true,
        message: "Logged in successfully"
      })
    } catch (error) {
      next(error)
    }
  }

  refreshAccessToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const accessToken = await this.authService.refreshAccessToken(req.cookies?.refresh_token);

      res.cookie("access_token", accessToken, {
        httpOnly: true,
        maxAge: timeToMS(1, 'h'), // 1 hour
      });
      res.status(200).json({
        success: true,
        message: "Access token refreshed successfully"
      });
    } catch (error) {
      next(error)
    }
  }

  forgetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.authService.forgetPassword(req.body);
      return res.status(200).json({
        success: true,
        message: "Password updated successfully"
      })
    } catch (error) {
      next(error)
    }
  }

  loginWithGoogle = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tokens = await this.authService.loginWithGoogle(req.body);
      return res.status(200).json({
        success: true,
        Data: tokens
      })
    } catch (error) {
      next(error)
    }
  }
}
