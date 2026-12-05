import { Router } from "express";
import authRouter from "./app/auth/route.js";
import postRouter from "./app/post/route.js";
import userRouter from "./app/user/route.js";
import commentRouter, { postCommentsRouter } from "./app/comment/route.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/posts/:postId/comments", postCommentsRouter);
router.use("/posts", postRouter);
router.use("/user", userRouter);
router.use("/comments", commentRouter);

export default router;
