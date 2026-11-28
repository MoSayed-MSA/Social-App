import { Request, Response, NextFunction } from "express";
import authService, { AuthService } from "../service/auth.service.js";

export class AuthController {
  private readonly authService: AuthService = authService;

  constructor() {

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
}
export default new AuthController();
