export const TASK_STATUS = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  IN_REVIEW: "IN_REVIEW",
  DONE: "DONE",
  CANCELLED: "CANCELLED",
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

export const TASK_PRIORITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  URGENT: "URGENT",
} as const;

export type TaskPriority = (typeof TASK_PRIORITY)[keyof typeof TASK_PRIORITY];

export const TASK_LABEL = {
  FRONTEND: "FRONTEND",
  BACKEND: "BACKEND",
  BUG: "BUG",
  FEATURE: "FEATURE",
  RESEARCH: "RESEARCH",
  URGENT: "URGENT",
} as const;

export type TaskLabel = (typeof TASK_LABEL)[keyof typeof TASK_LABEL];
