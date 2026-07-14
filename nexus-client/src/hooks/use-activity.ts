import { useQuery } from "@tanstack/react-query";
import ActivityService from "@/services/activity.service";
import { ACTIVITY_LIMIT, DASHBOARD_WIDGET_LIMIT } from "@/lib/constants";

export function useWorkspaceActivity(
  workspaceId?: string,
  limit: number = ACTIVITY_LIMIT
) {
  return useQuery({
    queryKey: ["activity", workspaceId, "workspace", limit],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      const activities = await ActivityService.getWorkspaceFeed(workspaceId!);
      return activities.slice(0, limit);
    },
  });
}

export function useProjectActivity(
  workspaceId?: string,
  projectId?: string,
  limit: number = ACTIVITY_LIMIT
) {
  return useQuery({
    queryKey: ["activity", workspaceId, "project", projectId, limit],
    enabled: Boolean(workspaceId && projectId),
    queryFn: async () => {
      const activities = await ActivityService.getProjectFeed(
        workspaceId!,
        projectId!
      );
      return activities.slice(0, limit);
    },
  });
}

export function useDashboardActivity(workspaceId?: string) {
  return useWorkspaceActivity(workspaceId, DASHBOARD_WIDGET_LIMIT);
}
