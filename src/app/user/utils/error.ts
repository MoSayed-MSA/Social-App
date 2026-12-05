import { AppError } from "../../../pkg/error/error.js";

export const userErrors = {
  notFound: () => new AppError("user not found", 404),
  invalidId: () => new AppError("invalid user id", 400),
  blocked: () => new AppError("You cannot interact with this user", 403),
  privateAccount: () => new AppError("This account is private", 403),
  nothingToUpdate: () => new AppError("nothing to update", 400),
  invalidField: (field: string, rule: string) => new AppError(`${field} ${rule}`, 400),
  fileRequired: () => new AppError("profilePic file is required", 400),
  searchQueryRequired: () => new AppError("search query (q) is required", 400),
  selfFollow: () => new AppError("You cannot follow yourself", 400),
  alreadyFollowing: () => new AppError("You are already following this user", 400),
  followRequestPending: () => new AppError("Follow request already pending", 400),
  notFollowing: () => new AppError("You are not following this user", 404),
  followRequestNotFound: () => new AppError("Follow request not found", 404),
  invalidRequestId: () => new AppError("invalid request id", 400),
};
