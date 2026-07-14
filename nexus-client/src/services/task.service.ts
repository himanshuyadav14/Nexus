import { api } from "@/lib/api";
import { CreateTaskInput, UpdateTaskInput } from "@/lib/validators";
import { ApiSuccessResponse, PaginationMeta } from "@/types/api.types";
import { Task, TaskStatus } from "@/types/task.types";

export interface ListTasksParams {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  label?: string;
  assignee?: string;
  q?: string;
  board?: boolean;
}

export interface ListTasksResult {
  tasks: Task[];
  pagination?: PaginationMeta;
}

export interface ReorderTaskItem {
  id: string;
  position: number;
  status?: TaskStatus;
}

const base = (workspaceId: string, projectId: string) =>
  `/workspaces/${workspaceId}/projects/${projectId}/tasks`;

export class TaskService {
  static async list(
    workspaceId: string,
    projectId: string,
    params: ListTasksParams = {}
  ): Promise<ListTasksResult> {
    const res = await api.get<
      ApiSuccessResponse<{ tasks: Task[]; pagination?: PaginationMeta }>
    >(base(workspaceId, projectId), {
      params: {
        ...(params.board ? { board: true } : {}),
        page: params.page,
        limit: params.limit,
        status: params.status || undefined,
        priority: params.priority || undefined,
        label: params.label || undefined,
        assignee: params.assignee || undefined,
        q: params.q || undefined,
      },
    });
    return {
      tasks: res.data.data.tasks,
      pagination: res.data.data.pagination,
    };
  }

  static async getById(
    workspaceId: string,
    projectId: string,
    taskId: string
  ): Promise<Task> {
    const res = await api.get<ApiSuccessResponse<{ task: Task }>>(
      `${base(workspaceId, projectId)}/${taskId}`
    );
    return res.data.data.task;
  }

  static async create(
    workspaceId: string,
    projectId: string,
    data: CreateTaskInput
  ): Promise<Task> {
    const res = await api.post<ApiSuccessResponse<{ task: Task }>>(
      base(workspaceId, projectId),
      data
    );
    return res.data.data.task;
  }

  static async update(
    workspaceId: string,
    projectId: string,
    taskId: string,
    data: UpdateTaskInput
  ): Promise<Task> {
    const res = await api.patch<ApiSuccessResponse<{ task: Task }>>(
      `${base(workspaceId, projectId)}/${taskId}`,
      data
    );
    return res.data.data.task;
  }

  static async updateStatus(
    workspaceId: string,
    projectId: string,
    taskId: string,
    status: TaskStatus
  ): Promise<Task> {
    const res = await api.patch<ApiSuccessResponse<{ task: Task }>>(
      `${base(workspaceId, projectId)}/${taskId}/status`,
      { status }
    );
    return res.data.data.task;
  }

  static async updateAssignee(
    workspaceId: string,
    projectId: string,
    taskId: string,
    assigneeId: string | null
  ): Promise<Task> {
    const res = await api.patch<ApiSuccessResponse<{ task: Task }>>(
      `${base(workspaceId, projectId)}/${taskId}/assignee`,
      { assigneeId }
    );
    return res.data.data.task;
  }

  static async delete(
    workspaceId: string,
    projectId: string,
    taskId: string
  ): Promise<void> {
    await api.delete(`${base(workspaceId, projectId)}/${taskId}`);
  }

  static async reorder(
    workspaceId: string,
    projectId: string,
    tasks: ReorderTaskItem[]
  ): Promise<Task[]> {
    const res = await api.patch<ApiSuccessResponse<{ tasks: Task[] }>>(
      `${base(workspaceId, projectId)}/reorder`,
      { tasks }
    );
    return res.data.data.tasks;
  }
}

export default TaskService;
