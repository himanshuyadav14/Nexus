import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import CommentService, { AddCommentInput } from "@/services/comment.service";
import { getErrorMessage } from "@/lib/utils";

export function useTaskComments(
  workspaceId?: string,
  projectId?: string,
  taskId?: string | null
) {
  return useQuery({
    queryKey: ["comments", taskId],
    enabled: Boolean(workspaceId && projectId && taskId),
    queryFn: () =>
      CommentService.list(workspaceId!, projectId!, taskId!),
  });
}

export function useAddComment(
  workspaceId: string,
  projectId: string,
  taskId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddCommentInput) =>
      CommentService.add(workspaceId, projectId, taskId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", taskId] });
      toast.success("Comment added");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteComment(
  workspaceId: string,
  projectId: string,
  taskId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) =>
      CommentService.remove(workspaceId, projectId, taskId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", taskId] });
      toast.success("Comment deleted");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
