export type ActivityType =
  | "TASK_CREATED"
  | "TASK_UPDATED"
  | "TASK_STATUS_CHANGED"
  | "TASK_ASSIGNED"
  | "TASK_DELETED"
  | "DOC_CREATED"
  | "DOC_UPDATED"
  | "DOC_DELETED"
  | "FILE_UPLOADED"
  | "FILE_DELETED"
  | "MEMBER_JOINED"
  | "MEMBER_REMOVED"
  | "MEMBER_ROLE_CHANGED"
  | "PROJECT_CREATED"
  | "PROJECT_UPDATED"
  | "PROJECT_ARCHIVED";

export interface Activity {
  _id: string;
  workspaceId: string;
  projectId?: string | null;
  actorId: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  type: ActivityType;
  entityId: string;
  entityType: "Task" | "Document" | "File" | "Member" | "Project";
  metadata?: Record<string, unknown>;
  createdAt: string;
}
