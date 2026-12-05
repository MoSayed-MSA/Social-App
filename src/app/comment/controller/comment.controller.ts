import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/DI/tokens.js";
import { CommentService } from "../service/comment.service.js";

@injectable()
export class CommentController {

  constructor(@inject(TOKENS.CommentService) private readonly commentService: CommentService) { }

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comment = await this.commentService.createComment({
        content: req.body?.content,
        postId: req.params.postId as string,
        userId: req.user!.userId,
      });
      return res.status(201).json({ success: true, Data: comment });
    } catch (error) {
      next(error);
    }
  };

  getByPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.commentService.getPostComments({
        page: req.query.page as string | undefined,
        limit: req.query.limit as string | undefined,
        postId: req.params.postId as string,
        userId: req.user!.userId,
      });
      return res.status(200).json({ success: true, Data: data });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comment = await this.commentService.getCommentById({
        commentId: req.params.id as string,
        userId: req.user!.userId,
      });
      return res.status(200).json({ success: true, Data: comment });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comment = await this.commentService.updateComment({
        content: req.body?.content,
        commentId: req.params.id as string,
        userId: req.user!.userId,
      });
      return res.status(200).json({ success: true, Data: comment });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.commentService.deleteComment({
        commentId: req.params.id as string,
        userId: req.user!.userId,
      });
      return res.status(200).json({ success: true, message: "comment deleted successfully" });
    } catch (error) {
      next(error);
    }
  };
}
