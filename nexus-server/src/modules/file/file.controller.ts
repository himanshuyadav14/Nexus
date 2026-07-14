import { Request, Response } from "express";
import { FileService } from "./file.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

export class FileController {
  static upload = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();
    if (!req.file) throw ApiError.badRequest("No file uploaded");

    const file = await FileService.upload(
      req.workspaceId!,
      req.params.projectId as string,
      req.user._id.toString(),
      req.file
    );

    ApiResponse.success(res, 201, "File uploaded successfully", { file });
  };

  static list = async (req: Request, res: Response): Promise<void> => {
    const files = await FileService.list(
      req.workspaceId!,
      req.params.projectId as string
    );

    ApiResponse.success(res, 200, "Files fetched successfully", { files });
  };

  static remove = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    await FileService.delete(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.fileId as string,
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "File deleted successfully");
  };
}
