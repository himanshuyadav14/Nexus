import { Request, Response } from "express";
import { TaskService } from "./task.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import { TaskStatus } from "../../constants/task";

export class TaskController {
  static create = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const task = await TaskService.create(
      req.workspaceId!,
      req.params.projectId as string,
      req.user._id.toString(),
      req.body
    );

    ApiResponse.success(res, 201, "Task created successfully", { task });
  };

  static list = async (req: Request, res: Response): Promise<void> => {
    const board = req.query.board === "true";

    const filters = {
      status: typeof req.query.status === "string" ? req.query.status : undefined,
      priority:
        typeof req.query.priority === "string" ? req.query.priority : undefined,
      label: typeof req.query.label === "string" ? req.query.label : undefined,
      assignee:
        typeof req.query.assignee === "string" ? req.query.assignee : undefined,
      q: typeof req.query.q === "string" ? req.query.q : undefined,
    };

    if (board) {
      const tasks = await TaskService.listBoard(
        req.workspaceId!,
        req.params.projectId as string,
        filters
      );
      ApiResponse.success(res, 200, "Tasks fetched successfully", { tasks });
      return;
    }

    const result = await TaskService.list(
      req.workspaceId!,
      req.params.projectId as string,
      {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        ...filters,
      }
    );

    ApiResponse.paginated(
      res,
      "Tasks fetched successfully",
      { tasks: result.tasks },
      result.pagination
    );
  };

  static getOne = async (req: Request, res: Response): Promise<void> => {
    const task = await TaskService.getById(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.taskId as string
    );

    ApiResponse.success(res, 200, "Task fetched successfully", { task });
  };

  static update = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const task = await TaskService.update(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.taskId as string,
      req.user._id.toString(),
      req.body
    );

    ApiResponse.success(res, 200, "Task updated successfully", { task });
  };

  static updateStatus = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const task = await TaskService.updateStatus(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.taskId as string,
      req.user._id.toString(),
      req.body.status as TaskStatus
    );

    ApiResponse.success(res, 200, "Task status updated", { task });
  };

  static updateAssignee = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const task = await TaskService.updateAssignee(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.taskId as string,
      req.user._id.toString(),
      req.body.assigneeId
    );

    ApiResponse.success(res, 200, "Task assignee updated", { task });
  };

  static remove = async (req: Request, res: Response): Promise<void> => {
    await TaskService.delete(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.taskId as string
    );

    ApiResponse.success(res, 200, "Task deleted successfully");
  };

  static reorder = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const tasks = await TaskService.reorder(
      req.workspaceId!,
      req.params.projectId as string,
      req.user._id.toString(),
      req.body.tasks
    );

    ApiResponse.success(res, 200, "Tasks reordered successfully", { tasks });
  };
}
