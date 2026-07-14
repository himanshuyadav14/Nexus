import { Types } from "mongoose";
import {
  Notification,
  INotification,
  NotificationType,
  NotificationEntityType,
  NOTIFICATION_TYPE,
} from "../../models/notification.model";
import { ApiError } from "../../utils/ApiError";
import { buildPaginationMeta } from "../../utils/ApiResponse";
import { emitToRoom } from "../../config/socket.config";

export interface CreateNotificationInput {
  recipientId: string;
  workspaceId: string;
  type: NotificationType;
  message: string;
  entityId: string;
  entityType: NotificationEntityType;
}

interface ListQuery {
  page?: number;
  limit?: number;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export class NotificationService {
  static async create(
    data: CreateNotificationInput
  ): Promise<INotification | null> {
    try {
      const notification = await Notification.create({
        recipientId: new Types.ObjectId(data.recipientId),
        workspaceId: new Types.ObjectId(data.workspaceId),
        type: data.type,
        message: data.message,
        entityId: new Types.ObjectId(data.entityId),
        entityType: data.entityType,
        isRead: false,
      });

      emitToRoom(
        `user:${data.recipientId}`,
        "notification-received",
        notification
      );

      return notification;
    } catch (error) {
      console.error("[notification] Failed to create:", error);
      return null;
    }
  }

  static async list(
    userId: string,
    workspaceId: string | undefined,
    query: ListQuery = {}
  ): Promise<{
    notifications: INotification[];
    pagination: PaginationMeta;
    unreadCount: number;
  }> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {
      recipientId: new Types.ObjectId(userId),
    };
    if (workspaceId) {
      if (!Types.ObjectId.isValid(workspaceId)) {
        throw ApiError.badRequest("Invalid workspaceId");
      }
      filter.workspaceId = new Types.ObjectId(workspaceId);
    }

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter),
      Notification.countDocuments({ ...filter, isRead: false }),
    ]);

    return {
      notifications,
      pagination: buildPaginationMeta(page, limit, total),
      unreadCount,
    };
  }

  static async markAsRead(
    userId: string,
    notificationId: string
  ): Promise<INotification> {
    const notification = await Notification.findOne({
      _id: new Types.ObjectId(notificationId),
      recipientId: new Types.ObjectId(userId),
    });

    if (!notification) {
      throw ApiError.notFound("Notification not found");
    }

    notification.isRead = true;
    await notification.save();
    return notification;
  }

  static async markAllAsRead(
    userId: string,
    workspaceId: string
  ): Promise<number> {
    if (!Types.ObjectId.isValid(workspaceId)) {
      throw ApiError.badRequest("workspaceId is required");
    }

    const result = await Notification.updateMany(
      {
        recipientId: new Types.ObjectId(userId),
        workspaceId: new Types.ObjectId(workspaceId),
        isRead: false,
      },
      { $set: { isRead: true } }
    );

    return result.modifiedCount;
  }

  static async delete(
    userId: string,
    notificationId: string
  ): Promise<void> {
    const result = await Notification.deleteOne({
      _id: new Types.ObjectId(notificationId),
      recipientId: new Types.ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw ApiError.notFound("Notification not found");
    }
  }
}

export { NOTIFICATION_TYPE };
