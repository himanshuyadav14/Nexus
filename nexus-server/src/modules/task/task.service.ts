import { Types } from "mongoose";
import { Task, ITask } from "../../models/task.model";
import { Project } from "../../models/project.model";
import { ApiError } from "../../utils/ApiError";
import { buildPaginationMeta } from "../../utils/ApiResponse";
import {
  TaskStatus,
  TaskPriority,
  TaskLabel,
} from "../../constants/task";
import { createActivity } from "../../utils/activity.util";
import { ACTIVITY_TYPE, ENTITY_TYPE } from "../../constants/activityTypes";
import {
  NotificationService,
  NOTIFICATION_TYPE,
} from "../notification/notification.service";
import { NOTIFICATION_ENTITY_TYPE } from "../../models/notification.model";
import { User } from "../../models/user.model";
import { emitToRoom } from "../../config/socket.config";

function emitTaskUpdated(
  projectId: string,
  payload: {
    action: "created" | "updated" | "deleted";
    task?: ITask | null;
    taskId?: string;
  }
): void {
  emitToRoom(`project:${projectId}`, "task-updated", {
    projectId,
    ...payload,
  });
}

interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  label?: TaskLabel | null;
  assigneeId?: string | null;
  dueDate?: string | null;
}

interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  label?: TaskLabel | null;
  assigneeId?: string | null;
  dueDate?: string | null;
}

interface ListTasksQuery {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  label?: string;
  assignee?: string;
  q?: string;
}

interface ReorderItem {
  id: string;
  position: number;
  status?: TaskStatus;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

const POPULATE_ASSIGNEE = { path: "assigneeId", select: "name email avatarUrl" };

async function assertProjectInWorkspace(
  workspaceId: string,
  projectId: string
): Promise<void> {
  const project = await Project.findOne({
    _id: new Types.ObjectId(projectId),
    workspaceId: new Types.ObjectId(workspaceId),
  });
  if (!project) {
    throw ApiError.notFound("Project not found");
  }
}

export class TaskService {
  static async create(
    workspaceId: string,
    projectId: string,
    userId: string,
    data: CreateTaskInput
  ): Promise<ITask> {
    await assertProjectInWorkspace(workspaceId, projectId);

    const status = data.status || "TODO";
    const maxPos = await Task.findOne({
      projectId: new Types.ObjectId(projectId),
      status,
    })
      .sort({ position: -1 })
      .select("position");

    const position = (maxPos?.position ?? -1) + 1;

    const task = await Task.create({
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
      title: data.title,
      description: data.description || "",
      status,
      priority: data.priority || "MEDIUM",
      label: data.label ?? null,
      assigneeId: data.assigneeId
        ? new Types.ObjectId(data.assigneeId)
        : null,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
      position,
    });

    await createActivity({
      workspaceId,
      projectId,
      actorId: userId,
      type: ACTIVITY_TYPE.TASK_CREATED,
      entityId: task._id.toString(),
      entityType: ENTITY_TYPE.TASK,
      metadata: { title: task.title, status: task.status },
    });

    if (data.assigneeId && data.assigneeId !== userId) {
      const actor = await User.findById(userId).select("name");
      await NotificationService.create({
        recipientId: data.assigneeId,
        workspaceId,
        type: NOTIFICATION_TYPE.TASK_ASSIGNED,
        message: `${actor?.name || "Someone"} assigned you to "${task.title}"`,
        entityId: task._id.toString(),
        entityType: NOTIFICATION_ENTITY_TYPE.TASK,
      });
    }

    const populated = await task.populate(POPULATE_ASSIGNEE);
    emitTaskUpdated(projectId, { action: "created", task: populated });
    return populated;
  }

  static async list(
    workspaceId: string,
    projectId: string,
    query: ListTasksQuery
  ): Promise<{ tasks: ITask[]; pagination: PaginationMeta }> {
    await assertProjectInWorkspace(workspaceId, projectId);

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    };

    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority;
    if (query.label) filter.label = query.label;
    if (query.assignee) {
      filter.assigneeId = new Types.ObjectId(query.assignee);
    }
    if (query.q?.trim()) {
      filter.title = { $regex: query.q.trim(), $options: "i" };
    }

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate(POPULATE_ASSIGNEE)
        .sort({ position: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    return {
      tasks,
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  /** Fetch all tasks for kanban (grouped client-side), capped at 200 */
  static async listBoard(
    workspaceId: string,
    projectId: string,
    filters: Omit<ListTasksQuery, "page" | "limit">
  ): Promise<ITask[]> {
    await assertProjectInWorkspace(workspaceId, projectId);

    const filter: Record<string, unknown> = {
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    };

    if (filters.status) filter.status = filters.status;
    if (filters.priority) filter.priority = filters.priority;
    if (filters.label) filter.label = filters.label;
    if (filters.assignee) {
      filter.assigneeId = new Types.ObjectId(filters.assignee);
    }
    if (filters.q?.trim()) {
      filter.title = { $regex: filters.q.trim(), $options: "i" };
    }

    return Task.find(filter)
      .populate(POPULATE_ASSIGNEE)
      .sort({ status: 1, position: 1 })
      .limit(200);
  }

  static async getById(
    workspaceId: string,
    projectId: string,
    taskId: string
  ): Promise<ITask> {
    const task = await Task.findOne({
      _id: new Types.ObjectId(taskId),
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    }).populate(POPULATE_ASSIGNEE);

    if (!task) {
      throw ApiError.notFound("Task not found");
    }

    return task;
  }

  static async update(
    workspaceId: string,
    projectId: string,
    taskId: string,
    userId: string,
    data: UpdateTaskInput
  ): Promise<ITask> {
    const task = await Task.findOne({
      _id: new Types.ObjectId(taskId),
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    });

    if (!task) {
      throw ApiError.notFound("Task not found");
    }

    const previousStatus = task.status;
    const previousAssigneeId = task.assigneeId?.toString() || null;
    let statusChanged = false;
    let assigneeChanged = false;

    if (data.title !== undefined) task.title = data.title;
    if (data.description !== undefined) task.description = data.description;
    if (data.priority !== undefined) task.priority = data.priority;
    if (data.label !== undefined) task.label = data.label;
    if (data.dueDate !== undefined) {
      task.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }
    if (data.assigneeId !== undefined) {
      const nextAssignee = data.assigneeId || null;
      if (nextAssignee !== previousAssigneeId) {
        assigneeChanged = true;
      }
      task.assigneeId = data.assigneeId
        ? new Types.ObjectId(data.assigneeId)
        : null;
    }
    if (data.status !== undefined && data.status !== task.status) {
      // Place at end of new column
      const maxPos = await Task.findOne({
        projectId: task.projectId,
        status: data.status,
      })
        .sort({ position: -1 })
        .select("position");
      task.status = data.status;
      task.position = (maxPos?.position ?? -1) + 1;
      statusChanged = true;
    }

    task.updatedBy = new Types.ObjectId(userId);
    await task.save();

    if (statusChanged) {
      await createActivity({
        workspaceId,
        projectId,
        actorId: userId,
        type: ACTIVITY_TYPE.TASK_STATUS_CHANGED,
        entityId: task._id.toString(),
        entityType: ENTITY_TYPE.TASK,
        metadata: {
          title: task.title,
          from: previousStatus,
          to: task.status,
        },
      });
    }

    if (
      assigneeChanged &&
      data.assigneeId &&
      data.assigneeId !== userId
    ) {
      const actor = await User.findById(userId).select("name");
      await NotificationService.create({
        recipientId: data.assigneeId,
        workspaceId,
        type: NOTIFICATION_TYPE.TASK_ASSIGNED,
        message: `${actor?.name || "Someone"} assigned you to "${task.title}"`,
        entityId: task._id.toString(),
        entityType: NOTIFICATION_ENTITY_TYPE.TASK,
      });

      await createActivity({
        workspaceId,
        projectId,
        actorId: userId,
        type: ACTIVITY_TYPE.TASK_ASSIGNED,
        entityId: task._id.toString(),
        entityType: ENTITY_TYPE.TASK,
        metadata: { title: task.title, assigneeId: data.assigneeId },
      });
    }

    const populated = await task.populate(POPULATE_ASSIGNEE);
    emitTaskUpdated(projectId, { action: "updated", task: populated });
    return populated;
  }

  static async updateStatus(
    workspaceId: string,
    projectId: string,
    taskId: string,
    userId: string,
    status: TaskStatus
  ): Promise<ITask> {
    return this.update(workspaceId, projectId, taskId, userId, { status });
  }

  static async updateAssignee(
    workspaceId: string,
    projectId: string,
    taskId: string,
    userId: string,
    assigneeId: string | null
  ): Promise<ITask> {
    return this.update(workspaceId, projectId, taskId, userId, { assigneeId });
  }

  static async delete(
    workspaceId: string,
    projectId: string,
    taskId: string
  ): Promise<void> {
    const task = await Task.findOne({
      _id: new Types.ObjectId(taskId),
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    });

    if (!task) {
      throw ApiError.notFound("Task not found");
    }

    await task.deleteOne();
    emitTaskUpdated(projectId, {
      action: "deleted",
      taskId: task._id.toString(),
    });
  }

  /**
   * Bulk update positions (and optional status) for kanban drag-and-drop.
   */
  static async reorder(
    workspaceId: string,
    projectId: string,
    userId: string,
    items: ReorderItem[]
  ): Promise<ITask[]> {
    await assertProjectInWorkspace(workspaceId, projectId);

    const ops = items.map((item) => {
      const update: Record<string, unknown> = {
        position: item.position,
        updatedBy: new Types.ObjectId(userId),
      };
      if (item.status) {
        update.status = item.status;
      }
      return {
        updateOne: {
          filter: {
            _id: new Types.ObjectId(item.id),
            workspaceId: new Types.ObjectId(workspaceId),
            projectId: new Types.ObjectId(projectId),
          },
          update: { $set: update },
        },
      };
    });

    await Task.bulkWrite(ops);

    const ids = items.map((i) => new Types.ObjectId(i.id));
    const tasks = await Task.find({ _id: { $in: ids } })
      .populate(POPULATE_ASSIGNEE)
      .sort({ position: 1 });

    for (const task of tasks) {
      emitTaskUpdated(projectId, { action: "updated", task });
    }

    return tasks;
  }
}
