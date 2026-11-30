import { Router } from "express";
import authRouter from "./app/auth/route.js";
import postRouter from "./app/post/route.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/posts", postRouter);
// router.use("/user", );
// router.use("/comment", );

export default router;
