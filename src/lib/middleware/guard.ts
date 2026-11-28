import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../pkg/error/error.js";
import { verifyToken } from "../security/jwt.js";

export interface GuardRequest extends Request {
    user?: { userId: string; email: string };
}

export function guard(req: GuardRequest, res: Response, next: NextFunction): void {
    try {
        const token = req.cookies?.access_token as string | undefined;
        if (!token) {
            throw new AppError("No token provided", 401);
        }

        req.user = verifyToken(token);
        next();
    } catch (error) {
        next(error);
    }
}
    