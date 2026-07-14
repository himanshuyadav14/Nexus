import {
  getWorkspaceActivity,
  getProjectActivity,
  ACTIVITY_FEED_LIMIT,
} from "../../utils/activity.util";
import { IActivity } from "../../models/activity.model";

export class ActivityService {
  /**
   * Last 50 workspace activity events (hard cap, no pagination).
   */
  static async getWorkspaceFeed(
    workspaceId: string
  ): Promise<IActivity[]> {
    return getWorkspaceActivity(workspaceId, ACTIVITY_FEED_LIMIT);
  }

  /**
   * Last 50 project activity events (hard cap, no pagination).
   */
  static async getProjectFeed(
    workspaceId: string,
    projectId: string
  ): Promise<IActivity[]> {
    return getProjectActivity(workspaceId, projectId, ACTIVITY_FEED_LIMIT);
  }
}
