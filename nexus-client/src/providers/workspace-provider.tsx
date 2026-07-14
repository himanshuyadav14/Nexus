"use client";

import React, { createContext, useContext, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useAuthStore } from "@/store/auth.store";
import { useSocket } from "@/providers/socket-provider";
import { api } from "@/lib/api";
import { Workspace, WorkspaceMember } from "@/types/workspace.types";
import { ApiSuccessResponse } from "@/types/api.types";

const WorkspaceContext = createContext<null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const router = useRouter();
  const socket = useSocket();
  const { isAuthenticated } = useAuthStore();
  const { currentWorkspace, setWorkspace, setRole, setProject } =
    useWorkspaceStore();
  const workspaceSlug = params.workspaceSlug as string | undefined;

  useEffect(() => {
    if (!isAuthenticated || !workspaceSlug) {
      setWorkspace(null);
      setRole(null);
      setProject(null);
      return;
    }

    const fetchWorkspaceContext = async () => {
      try {
        const wsRes = await api.get<
          ApiSuccessResponse<{ workspace: Workspace }>
        >(`/workspaces/${workspaceSlug}`);

        if (wsRes.data.success && wsRes.data.data.workspace) {
          const workspace = wsRes.data.data.workspace;
          setWorkspace(workspace);

          const memberRes = await api.get<
            ApiSuccessResponse<{ membership: WorkspaceMember }>
          >(`/workspaces/${workspace._id}/members/me`);

          if (memberRes.data.success && memberRes.data.data.membership) {
            setRole(memberRes.data.data.membership.role);
          }
        }
      } catch (err) {
        console.error("Failed to load workspace context:", err);
        router.push("/onboarding");
      }
    };

    if (!currentWorkspace || currentWorkspace.slug !== workspaceSlug) {
      fetchWorkspaceContext();
    }
  }, [
    workspaceSlug,
    isAuthenticated,
    currentWorkspace,
    setWorkspace,
    setRole,
    setProject,
    router,
  ]);

  useEffect(() => {
    const workspaceId = currentWorkspace?._id;
    if (!socket || !workspaceId) return;

    socket.emit("join-workspace", workspaceId);
    return () => {
      socket.emit("leave-workspace", workspaceId);
    };
  }, [socket, currentWorkspace?._id]);

  return (
    <WorkspaceContext.Provider value={null}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export const useWorkspaceContext = () => useContext(WorkspaceContext);
