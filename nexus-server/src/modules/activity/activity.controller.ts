import { Request, Response } from "express";
import { ActivityService } from "./activity.service";
import { ApiResponse } from "../../utils/ApiResponse";

export class ActivityController {
  static workspaceFeed = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const activities = await ActivityService.getWorkspaceFeed(
      req.workspaceId!
    );

    ApiResponse.success(res, 200, "Activity feed fetched successfully", {
      activities,
    });
  };

  static projectFeed = async (req: Request, res: Response): Promise<void> => {
    const activities = await ActivityService.getProjectFeed(
      req.workspaceId!,
      req.params.projectId as string
    );

    ApiResponse.success(res, 200, "Project activity feed fetched successfully", {
      activities,
    });
  };
}
