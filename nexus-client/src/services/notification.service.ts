import { api } from "@/lib/api";
import { ApiSuccessResponse, PaginationMeta } from "@/types/api.types";
import { Notification } from "@/types/notification.types";

export interface NotificationsResult {
  notifications: Notification[];
  unreadCount: number;
  pagination?: PaginationMeta;
}

export class NotificationService {
  static async list(workspaceId?: string): Promise<NotificationsResult> {
    const res = await api.get<
      ApiSuccessResponse<NotificationsResult & { pagination?: PaginationMeta }>
    >("/notifications", {
      params: workspaceId ? { workspaceId } : undefined,
    });
    return res.data.data;
  }

  static async markRead(notificationId: string): Promise<Notification> {
    const res = await api.patch<
      ApiSuccessResponse<{ notification: Notification }>
    >(`/notifications/${notificationId}/read`);
    return res.data.data.notification;
  }

  static async markAllRead(workspaceId?: string): Promise<void> {
    await api.patch("/notifications/read-all", undefined, {
      params: workspaceId ? { workspaceId } : undefined,
    });
  }

  static async delete(notificationId: string): Promise<void> {
    await api.delete(`/notifications/${notificationId}`);
  }
}

export default NotificationService;
