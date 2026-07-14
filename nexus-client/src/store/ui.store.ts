import { create } from "zustand";

type ModalType =
  | "createWorkspace"
  | "createProject"
  | "createTask"
  | "createDocument"
  | "inviteMember"
  | "confirmDelete"
  | "keyboardShortcuts"
  | null;

interface ActiveModal {
  type: ModalType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload?: any;
}

interface UIState {
  sidebarOpen: boolean;
  commandPaletteOpen: boolean;
  activeModal: ActiveModal;
  /** Task id currently open in the detail panel (for realtime comment sync) */
  activeTaskId: string | null;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setActiveTaskId: (taskId: string | null) => void;
  openModal: (type: ModalType, payload?: unknown) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  commandPaletteOpen: false,
  activeModal: { type: null },
  activeTaskId: null,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setActiveTaskId: (taskId) => set({ activeTaskId: taskId }),
  openModal: (type, payload) => set({ activeModal: { type, payload } }),
  closeModal: () => set({ activeModal: { type: null, payload: undefined } }),
}));
