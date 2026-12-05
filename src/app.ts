import "reflect-metadata";
import cookieParser from "cookie-parser";
import express, { type NextFunction, type Request, type Response } from "express";
import { connectDB } from "./lib/db/connection.js";
import router from "./routes.js";
import { AppError } from "./pkg/error/error.js";
import { UPLOADS_DIR } from "./pkg/uploadFiles/multer.js";

export function createApp() {
    const app = express();
    connectDB();
    app.use(express.json());
    app.use(cookieParser());
    app.use("/uploads", express.static(UPLOADS_DIR));
    app.use("/api", router);

    app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
        if (err instanceof AppError) {
            return res.status(err.statusCode).json({
                success: false,
                message: err.message,
            });
        }

        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    });

    return app;
}