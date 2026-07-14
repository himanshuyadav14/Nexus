import { create } from "zustand";
import { Workspace, Role } from "../types/workspace.types";
import { Project } from "../types/project.types";

interface WorkspaceState {
  currentWorkspace: Workspace | null;
  currentProject: Project | null;
  myRole: Role | null;
  setWorkspace: (workspace: Workspace | null) => void;
  setProject: (project: Project | null) => void;
  setRole: (role: Role | null) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  currentWorkspace: null,
  currentProject: null,
  myRole: null,
  setWorkspace: (workspace) => set({ currentWorkspace: workspace }),
  setProject: (project) => set({ currentProject: project }),
  setRole: (role) => set({ myRole: role }),
}));
