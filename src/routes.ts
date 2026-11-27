import { Router } from "express";
import authRouter from "./app/auth/route.js";

const router = Router();

router.use("/auth", authRouter);
// router.use("/user", );
// router.use("/post", );
// router.use("/comment", );

export default router;