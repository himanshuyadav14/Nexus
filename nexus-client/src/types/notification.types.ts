export interface Notification {
  _id: string;
  recipientId: string;
  workspaceId: string;
  type:
    | "TASK_ASSIGNED"
    | "INVITATION_ACCEPTED"
    | "COMMENT_MENTIONED"
    | "CHAT_MENTIONED";
  isRead: boolean;
  message: string;
  entityId: string;
  entityType: "TASK" | "WORKSPACE_MEMBER" | "MESSAGE";
  createdAt: string;
}
