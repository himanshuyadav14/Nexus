import { Schema, model, Document, Types } from "mongoose";

export const NOTIFICATION_TYPE = {
  TASK_ASSIGNED: "TASK_ASSIGNED",
  INVITATION_ACCEPTED: "INVITATION_ACCEPTED",
  COMMENT_MENTIONED: "COMMENT_MENTIONED",
  CHAT_MENTIONED: "CHAT_MENTIONED",
} as const;

export type NotificationType =
  (typeof NOTIFICATION_TYPE)[keyof typeof NOTIFICATION_TYPE];

export const NOTIFICATION_ENTITY_TYPE = {
  TASK: "TASK",
  WORKSPACE_MEMBER: "WORKSPACE_MEMBER",
  MESSAGE: "MESSAGE",
} as const;

export type NotificationEntityType =
  (typeof NOTIFICATION_ENTITY_TYPE)[keyof typeof NOTIFICATION_ENTITY_TYPE];

export interface INotification extends Document {
  recipientId: Types.ObjectId;
  workspaceId: Types.ObjectId;
  type: NotificationType;
  isRead: boolean;
  message: string;
  entityId: Types.ObjectId;
  entityType: NotificationEntityType;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPE),
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, "Message cannot exceed 500 characters"],
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    entityType: {
      type: String,
      enum: Object.values(NOTIFICATION_ENTITY_TYPE),
      required: true,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipientId: 1, createdAt: -1 });
notificationSchema.index({ recipientId: 1, isRead: 1 });

export const Notification = model<INotification>(
  "Notification",
  notificationSchema
);
