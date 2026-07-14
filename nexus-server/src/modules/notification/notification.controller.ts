import { Request, Response } from "express";
import { NotificationService } from "./notification.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

export class NotificationController {
  static list = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const workspaceId =
      typeof req.query.workspaceId === "string"
        ? req.query.workspaceId
        : undefined;

    const result = await NotificationService.list(
      req.user._id.toString(),
      workspaceId,
      {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 20,
      }
    );

    ApiResponse.paginated(
      res,
      "Notifications fetched successfully",
      {
        notifications: result.notifications,
        unreadCount: result.unreadCount,
      },
      result.pagination
    );
  };

  static markAsRead = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const notification = await NotificationService.markAsRead(
      req.user._id.toString(),
      req.params.id as string
    );

    ApiResponse.success(res, 200, "Notification marked as read", {
      notification,
    });
  };

  static markAllAsRead = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const workspaceId =
      typeof req.query.workspaceId === "string"
        ? req.query.workspaceId
        : typeof req.body?.workspaceId === "string"
          ? req.body.workspaceId
          : "";

    if (!workspaceId) {
      throw ApiError.badRequest("workspaceId query parameter is required");
    }

    const modifiedCount = await NotificationService.markAllAsRead(
      req.user._id.toString(),
      workspaceId
    );

    ApiResponse.success(res, 200, "All notifications marked as read", {
      modifiedCount,
    });
  };

  static remove = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    await NotificationService.delete(
      req.user._id.toString(),
      req.params.id as string
    );

    ApiResponse.success(res, 200, "Notification deleted successfully");
  };
}
