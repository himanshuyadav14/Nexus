import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import DocumentService, {
  CreateDocumentInput,
  ListDocumentsParams,
  UpdateDocumentInput,
} from "@/services/document.service";
import { getErrorMessage } from "@/lib/utils";
import { PAGINATION_LIMIT } from "@/lib/constants";
import { useWorkspaceStore } from "@/store/workspace.store";

export function useDocuments(
  workspaceId?: string,
  projectId?: string,
  params: ListDocumentsParams = {}
) {
  return useQuery({
    queryKey: [
      "documents",
      workspaceId,
      projectId,
      params.page ?? 1,
      params.limit ?? PAGINATION_LIMIT,
    ],
    enabled: Boolean(workspaceId && projectId),
    queryFn: () =>
      DocumentService.list(workspaceId!, projectId!, {
        page: params.page ?? 1,
        limit: params.limit ?? PAGINATION_LIMIT,
      }),
  });
}

export function useDocument(
  workspaceId?: string,
  projectId?: string,
  docId?: string
) {
  return useQuery({
    queryKey: ["document", workspaceId, projectId, docId],
    enabled: Boolean(workspaceId && projectId && docId),
    queryFn: () =>
      DocumentService.getById(workspaceId!, projectId!, docId!),
  });
}

export function useCreateDocument(
  workspaceId: string,
  projectId: string,
  workspaceSlug?: string
) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { currentWorkspace } = useWorkspaceStore();

  return useMutation({
    mutationFn: (data: CreateDocumentInput) =>
      DocumentService.create(workspaceId, projectId, data),
    onSuccess: (document) => {
      queryClient.invalidateQueries({
        queryKey: ["documents", workspaceId, projectId],
      });
      toast.success("Document created");
      const slug = workspaceSlug || currentWorkspace?.slug;
      if (slug) {
        router.push(
          `/workspace/${slug}/projects/${projectId}/documents/${document._id}`
        );
      }
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateDocument(
  workspaceId: string,
  projectId: string,
  docId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateDocumentInput) =>
      DocumentService.update(workspaceId, projectId, docId, data),
    onSuccess: (document) => {
      queryClient.setQueryData(
        ["document", workspaceId, projectId, docId],
        document
      );
      queryClient.invalidateQueries({
        queryKey: ["documents", workspaceId, projectId],
      });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateDocumentContent(
  workspaceId: string,
  projectId: string,
  docId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: Record<string, unknown>) =>
      DocumentService.updateContent(workspaceId, projectId, docId, content),
    onSuccess: (document) => {
      queryClient.setQueryData(
        ["document", workspaceId, projectId, docId],
        document
      );
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteDocument(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { currentWorkspace } = useWorkspaceStore();

  return useMutation({
    mutationFn: (docId: string) =>
      DocumentService.delete(workspaceId, projectId, docId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["documents", workspaceId, projectId],
      });
      toast.success("Document deleted");
      const slug = currentWorkspace?.slug;
      if (slug) {
        router.push(`/workspace/${slug}/projects/${projectId}/documents`);
      }
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
