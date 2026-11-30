import { Router } from "express";
import container from "../../lib/DI/container.js";
import { TOKENS } from "../../lib/DI/tokens.js";
import { authenticate } from "../../lib/middleware/auth.js";
import { PostController } from "./controller/post.controller.js";

const postRouter = Router();

const postController = container.resolve<PostController>(TOKENS.PostController)

postRouter.use(authenticate);

postRouter.post("/", postController.create);
postRouter.get("/", postController.getAll);
postRouter.get("/me", postController.getMine);
postRouter.get("/:id", postController.getById);
postRouter.patch("/:id", postController.update);
postRouter.delete("/:id", postController.remove);

export default postRouter;
