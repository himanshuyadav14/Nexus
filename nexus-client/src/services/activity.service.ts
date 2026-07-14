import { api } from "@/lib/api";
import { ApiSuccessResponse } from "@/types/api.types";
import { Activity } from "@/types/activity.types";

export class ActivityService {
  static async getWorkspaceFeed(workspaceId: string): Promise<Activity[]> {
    const res = await api.get<
      ApiSuccessResponse<{ activities: Activity[] }>
    >(`/workspaces/${workspaceId}/activity`);
    return res.data.data.activities;
  }

  static async getProjectFeed(
    workspaceId: string,
    projectId: string
  ): Promise<Activity[]> {
    const res = await api.get<
      ApiSuccessResponse<{ activities: Activity[] }>
    >(`/workspaces/${workspaceId}/activity/projects/${projectId}`);
    return res.data.data.activities;
  }
}

export default ActivityService;
