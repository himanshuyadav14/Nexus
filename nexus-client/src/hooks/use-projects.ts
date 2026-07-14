import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ProjectService, {
  ListProjectsParams,
} from "@/services/project.service";
import { getErrorMessage } from "@/lib/utils";
import { useWorkspaceStore } from "@/store/workspace.store";
import {
  CreateProjectInput,
  UpdateProjectInput,
} from "@/lib/validators";
import { PAGINATION_LIMIT } from "@/lib/constants";

export function useProjects(
  workspaceId?: string,
  params: ListProjectsParams = {}
) {
  return useQuery({
    queryKey: [
      "projects",
      workspaceId,
      params.page ?? 1,
      params.limit ?? PAGINATION_LIMIT,
      params.archived ?? false,
      params.q ?? "",
    ],
    enabled: Boolean(workspaceId),
    queryFn: () =>
      ProjectService.list(workspaceId!, {
        page: params.page ?? 1,
        limit: params.limit ?? PAGINATION_LIMIT,
        archived: params.archived ?? false,
        q: params.q,
      }),
  });
}

export function useProject(workspaceId?: string, projectId?: string) {
  return useQuery({
    queryKey: ["project", workspaceId, projectId],
    enabled: Boolean(workspaceId && projectId),
    queryFn: () => ProjectService.getById(workspaceId!, projectId!),
  });
}

export function useCreateProject(workspaceId: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { currentWorkspace } = useWorkspaceStore();

  return useMutation({
    mutationFn: (data: CreateProjectInput) =>
      ProjectService.create(workspaceId, data),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      toast.success("Project created successfully");
      const slug = currentWorkspace?.slug;
      if (slug) {
        router.push(`/workspace/${slug}/projects/${project._id}/tasks`);
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateProject(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();
  const { currentProject, setProject } = useWorkspaceStore();

  return useMutation({
    mutationFn: (data: UpdateProjectInput) =>
      ProjectService.update(workspaceId, projectId, data),
    onSuccess: (project) => {
      if (currentProject?._id === project._id) {
        setProject(project);
      }
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      queryClient.invalidateQueries({
        queryKey: ["project", workspaceId, projectId],
      });
      toast.success("Project updated successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDeleteProject(workspaceId: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { currentWorkspace, setProject } = useWorkspaceStore();

  return useMutation({
    mutationFn: (projectId: string) =>
      ProjectService.delete(workspaceId, projectId),
    onSuccess: () => {
      setProject(null);
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      toast.success("Project deleted");
      if (currentWorkspace?.slug) {
        router.push(`/workspace/${currentWorkspace.slug}/projects`);
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useToggleArchiveProject(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) =>
      ProjectService.toggleArchive(workspaceId, projectId),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      queryClient.invalidateQueries({
        queryKey: ["project", workspaceId, project._id],
      });
      toast.success(
        project.isArchived ? "Project archived" : "Project restored"
      );
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useToggleStarProject(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) =>
      ProjectService.toggleStar(workspaceId, projectId),
    onSuccess: ({ isStarred, project }) => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      queryClient.invalidateQueries({
        queryKey: ["project", workspaceId, project._id],
      });
      toast.success(isStarred ? "Project starred" : "Project unstarred");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
