export const APP_NAME = "Nexus";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const TASK_STATUS_LABELS: Record<string, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
  CANCELLED: "Cancelled",
};

export const TASK_PRIORITY_LABELS: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const TASK_LABEL_LABELS: Record<string, string> = {
  FRONTEND: "Frontend",
  BACKEND: "Backend",
  BUG: "Bug",
  FEATURE: "Feature",
  RESEARCH: "Research",
  URGENT: "Urgent",
};

export const TASK_STATUS_COLORS: Record<string, string> = {
  TODO: "bg-neutral-500",
  IN_PROGRESS: "bg-yellow-500",
  IN_REVIEW: "bg-yellow-600",
  DONE: "bg-green-500",
  CANCELLED: "bg-red-500",
};

export const TASK_PRIORITY_COLORS: Record<string, string> = {
  LOW: "text-neutral-500",
  MEDIUM: "text-neutral-700",
  HIGH: "text-yellow-600",
  URGENT: "text-red-500",
};

export const TASK_LABEL_COLORS: Record<string, string> = {
  FRONTEND: "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
  BACKEND: "bg-neutral-200 text-neutral-900 dark:bg-neutral-700 dark:text-neutral-100",
  BUG: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  FEATURE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  RESEARCH: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  URGENT: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

export const ROLE_LABELS: Record<string, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MEMBER: "Member",
};

export const PAGINATION_LIMIT = 10;
export const ACTIVITY_LIMIT = 50;
export const DASHBOARD_WIDGET_LIMIT = 5;
export const AI_MAX_INPUT_CHARS = 3000;
