import { Request, Response } from "express";
import { DocumentService } from "./document.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

export class DocumentController {
  static create = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const document = await DocumentService.create(
      req.workspaceId!,
      req.params.projectId as string,
      req.user._id.toString(),
      req.body
    );

    ApiResponse.success(res, 201, "Document created successfully", {
      document,
    });
  };

  static list = async (req: Request, res: Response): Promise<void> => {
    const result = await DocumentService.list(
      req.workspaceId!,
      req.params.projectId as string,
      {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
      }
    );

    ApiResponse.paginated(
      res,
      "Documents fetched successfully",
      { documents: result.documents },
      result.pagination
    );
  };

  static getById = async (req: Request, res: Response): Promise<void> => {
    const document = await DocumentService.getById(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.id as string
    );

    ApiResponse.success(res, 200, "Document fetched successfully", {
      document,
    });
  };

  static update = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const document = await DocumentService.update(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.id as string,
      req.user._id.toString(),
      req.body
    );

    ApiResponse.success(res, 200, "Document updated successfully", {
      document,
    });
  };

  static remove = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    await DocumentService.delete(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.id as string,
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "Document deleted successfully");
  };
}
