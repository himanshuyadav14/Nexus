export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE" | "CANCELLED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TaskLabel = "FRONTEND" | "BACKEND" | "BUG" | "FEATURE" | "RESEARCH" | "URGENT";

export interface Task {
  _id: string;
  workspaceId: string;
  projectId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  label?: TaskLabel | null;
  assigneeId?: {
    _id: string;
    name: string;
    email: string;
    avatarUrl?: string;
  } | null;
  createdBy: string;
  updatedBy?: string;
  dueDate?: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}
