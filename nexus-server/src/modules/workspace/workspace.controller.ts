import { Request, Response } from "express";
import { WorkspaceService } from "./workspace.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

export class WorkspaceController {
  /**
   * POST /api/workspaces
   */
  static create = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const workspace = await WorkspaceService.create(
      req.user._id.toString(),
      req.body
    );

    ApiResponse.success(res, 201, "Workspace created successfully", {
      workspace,
    });
  };

  /**
   * GET /api/workspaces
   */
  static list = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const workspaces = await WorkspaceService.listForUser(
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "Workspaces fetched successfully", {
      workspaces,
    });
  };

  /**
   * GET /api/workspaces/:workspaceId
   * Param may be ObjectId or slug.
   */
  static getOne = async (req: Request, res: Response): Promise<void> => {
    const workspace = await WorkspaceService.getByIdOrSlug(
      req.workspaceId!
    );

    ApiResponse.success(res, 200, "Workspace fetched successfully", {
      workspace,
    });
  };

  /**
   * PATCH /api/workspaces/:workspaceId
   */
  static update = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const workspace = await WorkspaceService.update(
      req.workspaceId!,
      req.user._id.toString(),
      req.body
    );

    ApiResponse.success(res, 200, "Workspace updated successfully", {
      workspace,
    });
  };

  /**
   * PATCH /api/workspaces/:workspaceId/logo
   */
  static updateLogo = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    if (!req.file) {
      throw ApiError.badRequest("Logo file is required");
    }

    const workspace = await WorkspaceService.updateLogo(
      req.workspaceId!,
      req.user._id.toString(),
      req.file.buffer,
      req.file.mimetype
    );

    ApiResponse.success(res, 200, "Workspace logo updated successfully", {
      workspace,
    });
  };

  /**
   * DELETE /api/workspaces/:workspaceId
   */
  static remove = async (req: Request, res: Response): Promise<void> => {
    await WorkspaceService.delete(req.workspaceId!);

    ApiResponse.success(res, 200, "Workspace deleted successfully");
  };

  /**
   * GET /api/workspaces/:workspaceId/dashboard
   */
  static dashboard = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const data = await WorkspaceService.getDashboard(
      req.workspaceId!,
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "Dashboard data fetched successfully", data);
  };
}
