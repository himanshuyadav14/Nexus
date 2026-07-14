import { Request, Response } from "express";
import { ProjectService } from "./project.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

export class ProjectController {
  /**
   * POST /api/workspaces/:workspaceId/projects
   */
  static create = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const project = await ProjectService.create(
      req.workspaceId!,
      req.user._id.toString(),
      req.body
    );

    ApiResponse.success(res, 201, "Project created successfully", { project });
  };

  /**
   * GET /api/workspaces/:workspaceId/projects
   * Query: page, limit, archived, q
   */
  static list = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const archived =
      typeof req.query.archived === "string"
        ? req.query.archived === "true"
        : false;

    const result = await ProjectService.list(
      req.workspaceId!,
      req.user._id.toString(),
      {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        archived,
        q: typeof req.query.q === "string" ? req.query.q : undefined,
      }
    );

    ApiResponse.paginated(
      res,
      "Projects fetched successfully",
      { projects: result.projects },
      result.pagination
    );
  };

  /**
   * GET /api/workspaces/:workspaceId/projects/:projectId
   */
  static getOne = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const project = await ProjectService.getById(
      req.workspaceId!,
      req.params.projectId as string,
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "Project fetched successfully", { project });
  };

  /**
   * PATCH /api/workspaces/:workspaceId/projects/:projectId
   */
  static update = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const project = await ProjectService.update(
      req.workspaceId!,
      req.params.projectId as string,
      req.user._id.toString(),
      req.body
    );

    ApiResponse.success(res, 200, "Project updated successfully", { project });
  };

  /**
   * DELETE /api/workspaces/:workspaceId/projects/:projectId
   */
  static remove = async (req: Request, res: Response): Promise<void> => {
    await ProjectService.delete(
      req.workspaceId!,
      req.params.projectId as string
    );

    ApiResponse.success(res, 200, "Project deleted successfully");
  };

  /**
   * PATCH /api/workspaces/:workspaceId/projects/:projectId/archive
   */
  static toggleArchive = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const project = await ProjectService.toggleArchive(
      req.workspaceId!,
      req.params.projectId as string,
      req.user._id.toString()
    );

    ApiResponse.success(
      res,
      200,
      project.isArchived
        ? "Project archived successfully"
        : "Project restored successfully",
      { project }
    );
  };

  /**
   * PATCH /api/workspaces/:workspaceId/projects/:projectId/star
   */
  static toggleStar = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const { project, isStarred } = await ProjectService.toggleStar(
      req.workspaceId!,
      req.params.projectId as string,
      req.user._id.toString()
    );

    ApiResponse.success(
      res,
      200,
      isStarred ? "Project starred" : "Project unstarred",
      { project, isStarred }
    );
  };
}
