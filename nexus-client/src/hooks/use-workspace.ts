import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { useWorkspaceStore } from "@/store/workspace.store";
import {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
} from "@/lib/validators";
import { ApiSuccessResponse } from "@/types/api.types";
import { Workspace } from "@/types/workspace.types";

export function useWorkspaces() {
  return useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await api.get<
        ApiSuccessResponse<{ workspaces: Workspace[] }>
      >("/workspaces");
      return res.data.data.workspaces;
    },
  });
}

export function useWorkspace(workspaceIdOrSlug?: string) {
  return useQuery({
    queryKey: ["workspace", workspaceIdOrSlug],
    enabled: Boolean(workspaceIdOrSlug),
    queryFn: async () => {
      const res = await api.get<
        ApiSuccessResponse<{ workspace: Workspace }>
      >(`/workspaces/${workspaceIdOrSlug}`);
      return res.data.data.workspace;
    },
  });
}

export function useCreateWorkspace() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setWorkspace, setRole } = useWorkspaceStore();

  return useMutation({
    mutationFn: async (data: CreateWorkspaceInput) => {
      const res = await api.post<
        ApiSuccessResponse<{ workspace: Workspace }>
      >("/workspaces", data);
      return res.data.data.workspace;
    },
    onSuccess: (workspace) => {
      setWorkspace(workspace);
      setRole("OWNER");
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Workspace created successfully!");
      router.push(`/workspace/${workspace.slug}/projects`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateWorkspace(workspaceId: string) {
  const queryClient = useQueryClient();
  const { currentWorkspace, setWorkspace } = useWorkspaceStore();

  return useMutation({
    mutationFn: async (data: UpdateWorkspaceInput) => {
      const res = await api.patch<
        ApiSuccessResponse<{ workspace: Workspace }>
      >(`/workspaces/${workspaceId}`, data);
      return res.data.data.workspace;
    },
    onSuccess: (workspace) => {
      if (currentWorkspace?._id === workspace._id) {
        setWorkspace(workspace);
      }
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["workspace", workspace.slug] });
      queryClient.invalidateQueries({ queryKey: ["workspace", workspace._id] });
      toast.success("Workspace updated successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateWorkspaceLogo(workspaceId: string) {
  const queryClient = useQueryClient();
  const { currentWorkspace, setWorkspace } = useWorkspaceStore();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("logo", file);
      const res = await api.patch<
        ApiSuccessResponse<{ workspace: Workspace }>
      >(`/workspaces/${workspaceId}/logo`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data.data.workspace;
    },
    onSuccess: (workspace) => {
      if (currentWorkspace?._id === workspace._id) {
        setWorkspace(workspace);
      }
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["workspace"] });
      toast.success("Logo updated successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDeleteWorkspace(workspaceId: string) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setWorkspace, setRole, setProject } = useWorkspaceStore();

  return useMutation({
    mutationFn: async () => {
      await api.delete(`/workspaces/${workspaceId}`);
    },
    onSuccess: () => {
      setWorkspace(null);
      setRole(null);
      setProject(null);
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Workspace deleted");
      router.push("/onboarding");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

/** Combined hook used by UI surfaces */
export function useWorkspaceActions() {
  return {
    useWorkspaces,
    useWorkspace,
    useCreateWorkspace,
    useUpdateWorkspace,
    useUpdateWorkspaceLogo,
    useDeleteWorkspace,
  };
}
