import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import FileService from "@/services/file.service";
import { getErrorMessage } from "@/lib/utils";

export function useFiles(workspaceId?: string, projectId?: string) {
  return useQuery({
    queryKey: ["files", workspaceId, projectId],
    enabled: Boolean(workspaceId && projectId),
    queryFn: () => FileService.list(workspaceId!, projectId!),
  });
}

export function useUploadFile(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      file,
      onProgress,
    }: {
      file: File;
      onProgress?: (percent: number) => void;
    }) => FileService.upload(workspaceId, projectId, file, onProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["files", workspaceId, projectId],
      });
      queryClient.invalidateQueries({ queryKey: ["activity", workspaceId] });
      toast.success("File uploaded");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteFile(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fileId: string) =>
      FileService.delete(workspaceId, projectId, fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["files", workspaceId, projectId],
      });
      queryClient.invalidateQueries({ queryKey: ["activity", workspaceId] });
      toast.success("File deleted");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
