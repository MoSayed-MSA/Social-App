import multer, { diskStorage, type FileFilterCallback } from "multer";
import type { Request } from "express";
import { AppError } from "../error/error.js";

function fileUpload(allowedTypes: string[] = ["image/png", "image/jpeg"]) {
  return multer({
    fileFilter: function (
      req: Request,
      file: Express.Multer.File,
      cb: FileFilterCallback
    ) {
      if (!allowedTypes.includes(file.mimetype)) {
        return cb(new AppError("invalid file format", 400));
      }
      cb(null, true);
    },
    storage: diskStorage({
      destination: function (req, file, cb) {
        cb(null, "uploads");
      },
      filename: function (req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
      },
    }),
  });
}

export function uploadSingleFile(fieldName: string) {
  return fileUpload().single(fieldName);
}

export function uploadFilesArray(fieldName: string, maxCount?: number) {
  return fileUpload().array(fieldName, maxCount);
}

export function uploadFields(fieldName: string, maxCount?: number) {
  return fileUpload().fields([{ name: fieldName, maxCount }]);
}