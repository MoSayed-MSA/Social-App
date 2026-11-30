import { AppError } from "../../../pkg/error/error.js";

export const postErrors = {
  notFound: () => new AppError("post not found", 404),
  forbidden: () => new AppError("You are not allowed to modify this post", 403),
  emptyContent: () => new AppError("post content is required", 400),
  invalidId: () => new AppError("invalid post id", 400),
  nothingToUpdate: () => new AppError("nothing to update", 400),
};
