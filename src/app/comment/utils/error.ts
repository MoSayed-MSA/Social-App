import { AppError } from "../../../pkg/error/error.js";

export const commentErrors = {
  notFound: () => new AppError("comment not found", 404),
  postNotFound: () => new AppError("post not found", 404),
  forbidden: () => new AppError("You are not allowed to modify this comment", 403),
  emptyContent: () => new AppError("comment content is required", 400),
  contentTooLong: (max: number) => new AppError(`comment content must be at most ${max} characters`, 400),
  invalidId: () => new AppError("invalid id", 400),
  blocked: () => new AppError("You cannot interact with this user's content", 403),
  commentsDisabled: () => new AppError("comments are disabled for this post", 403),
};
