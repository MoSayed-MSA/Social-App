import { Router } from "express";
import container from "../../lib/DI/container.js";
import { TOKENS } from "../../lib/DI/tokens.js";
import { authenticate } from "../../lib/middleware/auth.js";
import { CommentController } from "./controller/comment.controller.js";

const commentController = container.resolve<CommentController>(TOKENS.CommentController)

// Mounted at /api/posts/:postId/comments (mergeParams exposes :postId)
export const postCommentsRouter = Router({ mergeParams: true });

postCommentsRouter.use(authenticate);

postCommentsRouter.post("/", commentController.create);
postCommentsRouter.get("/", commentController.getByPost);

// Mounted at /api/comments
const commentRouter = Router();

commentRouter.use(authenticate);

commentRouter.get("/:id", commentController.getById);
commentRouter.patch("/:id", commentController.update);
commentRouter.delete("/:id", commentController.remove);

export default commentRouter;
