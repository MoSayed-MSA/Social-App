import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/DI/tokens.js";
import { PostService } from "../service/post.service.js";

@injectable()
export class PostController {

  constructor(@inject(TOKENS.PostService) private readonly postService: PostService) { }

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const post = await this.postService.createPost({
        ...req.body,
        userId: req.user!.userId,
      });
      return res.status(201).json({ success: true, Data: post });
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.postService.getPosts({
        page: req.query.page as string | undefined,
        limit: req.query.limit as string | undefined,
        viewerId: req.user!.userId,
      });
      return res.status(200).json({ success: true, Data: data })
    } catch (error) {
      next(error)
    }
  };

  getMine = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.postService.getUserPosts({
        ...req.query,
        userId: req.user!.userId ,
      });
      return res.status(200).json({ success: true, Data: data });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const post = await this.postService.getPostById(req.params.id as string, req.user!.userId);
      return res.status(200).json({ success: true, Data: post })
    } catch (error) {
      next(error)
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const post = await this.postService.updatePost({
        ...req.body,
        userId: req.user!.userId,
        postId: req.params.id as string,
      });
      return res.status(200).json({ success: true, Data: post });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.postService.deletePost({
        userId: req.user!.userId,
        postId: req.params.id as string,
      });
      return res.status(200).json({ success: true, message: "post deleted successfully" })
    } catch (error) {
      next(error)
    }
  };
}
