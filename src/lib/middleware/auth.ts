import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../security/jwt.js";
import { AppError } from "../../pkg/error/error.js";

export function authenticate(req: Request, res: Response, next: NextFunction): void {
    const token = req.cookies?.access_token as string | undefined;

    if (!token) {
        next(new AppError("Unauthorized: Token missing", 401));
        return;
    }

    try {
        req.user = verifyToken(token); // { userId, email }
        next();
    } catch {
        next(new AppError("Invalid or expired token", 401));
    }
}
