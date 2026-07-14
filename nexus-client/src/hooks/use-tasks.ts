import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import TaskService, {
  ListTasksParams,
  ReorderTaskItem,
} from "@/services/task.service";
import { getErrorMessage } from "@/lib/utils";
import { CreateTaskInput, UpdateTaskInput } from "@/lib/validators";
import { PAGINATION_LIMIT } from "@/lib/constants";
import { Task, TaskStatus } from "@/types/task.types";

export function useTasks(
  workspaceId?: string,
  projectId?: string,
  params: ListTasksParams = {}
) {
  return useQuery({
    queryKey: [
      "tasks",
      workspaceId,
      projectId,
      params.board ?? false,
      params.page ?? 1,
      params.limit ?? PAGINATION_LIMIT,
      params.status ?? "",
      params.priority ?? "",
      params.label ?? "",
      params.assignee ?? "",
      params.q ?? "",
    ],
    enabled: Boolean(workspaceId && projectId),
    queryFn: () => TaskService.list(workspaceId!, projectId!, params),
  });
}

export function useTask(
  workspaceId?: string,
  projectId?: string,
  taskId?: string | null
) {
  return useQuery({
    queryKey: ["task", workspaceId, projectId, taskId],
    enabled: Boolean(workspaceId && projectId && taskId),
    queryFn: () => TaskService.getById(workspaceId!, projectId!, taskId!),
  });
}

export function useCreateTask(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskInput) =>
      TaskService.create(workspaceId, projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", workspaceId, projectId],
      });
      toast.success("Task created");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateTask(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      data,
    }: {
      taskId: string;
      data: UpdateTaskInput;
    }) => TaskService.update(workspaceId, projectId, taskId, data),
    onSuccess: (task) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", workspaceId, projectId],
      });
      queryClient.invalidateQueries({
        queryKey: ["task", workspaceId, projectId, task._id],
      });
      toast.success("Task updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateTaskStatus(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      status,
    }: {
      taskId: string;
      status: TaskStatus;
    }) => TaskService.updateStatus(workspaceId, projectId, taskId, status),
    onSuccess: (task) => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", workspaceId, projectId],
      });
      queryClient.setQueryData(
        ["task", workspaceId, projectId, task._id],
        task
      );
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteTask(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) =>
      TaskService.delete(workspaceId, projectId, taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", workspaceId, projectId],
      });
      toast.success("Task deleted");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useReorderTasks(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tasks: ReorderTaskItem[]) =>
      TaskService.reorder(workspaceId, projectId, tasks),
    onMutate: async (items) => {
      await queryClient.cancelQueries({
        queryKey: ["tasks", workspaceId, projectId],
      });

      const previous = queryClient.getQueriesData<{ tasks: Task[] }>({
        queryKey: ["tasks", workspaceId, projectId],
      });

      // Optimistic patch for board query
      queryClient.setQueriesData<{ tasks: Task[] }>(
        { queryKey: ["tasks", workspaceId, projectId, true] },
        (old) => {
          if (!old) return old;
          const map = new Map(items.map((i) => [i.id, i]));
          const tasks = old.tasks.map((t) => {
            const upd = map.get(t._id);
            if (!upd) return t;
            return {
              ...t,
              position: upd.position,
              ...(upd.status ? { status: upd.status } : {}),
            };
          });
          return { ...old, tasks };
        }
      );

      return { previous };
    },
    onError: (error, _vars, ctx) => {
      ctx?.previous?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      toast.error(getErrorMessage(error));
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", workspaceId, projectId],
      });
    },
  });
}
