import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import NotificationService from "@/services/notification.service";
import DashboardService from "@/services/dashboard.service";
import { getErrorMessage } from "@/lib/utils";

export function useNotifications(workspaceId?: string) {
  return useQuery({
    queryKey: ["notifications", workspaceId ?? "all"],
    queryFn: () => NotificationService.list(workspaceId),
    refetchInterval: 60_000,
  });
}

export function useDashboard(workspaceId?: string) {
  return useQuery({
    queryKey: ["dashboard", workspaceId],
    enabled: Boolean(workspaceId),
    queryFn: () => DashboardService.getWorkspaceDashboard(workspaceId!),
  });
}

export function useMarkNotificationRead(workspaceId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) =>
      NotificationService.markRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", workspaceId ?? "all"],
      });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useMarkAllNotificationsRead(workspaceId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => NotificationService.markAllRead(workspaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", workspaceId ?? "all"],
      });
      toast.success("All caught up");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteNotification(workspaceId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) =>
      NotificationService.delete(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", workspaceId ?? "all"],
      });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
