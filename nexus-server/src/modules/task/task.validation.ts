import { z } from "zod";

const TaskStatusEnum = z.enum([
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "CANCELLED",
]);

const TaskPriorityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);

const TaskLabelEnum = z.enum([
  "FRONTEND",
  "BACKEND",
  "BUG",
  "FEATURE",
  "RESEARCH",
  "URGENT",
]);

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).optional(),
  status: TaskStatusEnum.default("TODO"),
  priority: TaskPriorityEnum.default("MEDIUM"),
  label: TaskLabelEnum.nullable().optional(),
  assigneeId: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const updateTaskStatusSchema = z.object({
  status: TaskStatusEnum,
});

export const updateTaskAssigneeSchema = z.object({
  assigneeId: z.string().nullable(),
});

export const reorderTasksSchema = z.object({
  tasks: z
    .array(
      z.object({
        id: z.string().min(1),
        position: z.number().int().min(0),
        status: TaskStatusEnum.optional(),
      })
    )
    .min(1),
});
