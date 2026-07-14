const TOUR_STORAGE_PREFIX = "nexus-product-tour-done:";

export type TourStepId =
  | "welcome"
  | "workspace"
  | "projects"
  | "create-project"
  | "search"
  | "chat"
  | "notifications"
  | "members"
  | "done";

export interface ProductTourStep {
  id: TourStepId;
  /** Matches `data-tour` on a DOM node. Omit for centered cards. */
  target?: string;
  title: string;
  body: string;
  placement?: "bottom" | "top" | "left" | "right" | "center";
}

export const PRODUCT_TOUR_STEPS: ProductTourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Nexus",
    body: "A quick tour of the basics — projects, tasks, chat, and search. Takes under a minute.",
    placement: "center",
  },
  {
    id: "workspace",
    target: "workspace-switcher",
    title: "Your workspace",
    body: "Switch workspaces here, or create a new one when your team grows.",
    placement: "bottom",
  },
  {
    id: "projects",
    target: "nav-projects",
    title: "Projects",
    body: "Open Projects to organize boards, tasks, and documents for each initiative.",
    placement: "bottom",
  },
  {
    id: "create-project",
    target: "create-project",
    title: "Create a project",
    body: "Start here when you’re ready — every project gets its own task board.",
    placement: "left",
  },
  {
    id: "search",
    target: "command-search",
    title: "Search anywhere",
    body: "Jump to projects, tasks, and documents instantly. Press ⌘K (or Ctrl+K) anytime.",
    placement: "bottom",
  },
  {
    id: "chat",
    target: "workspace-chat",
    title: "Workspace chat",
    body: "Talk with your team in real time. Use @ people, # projects, and ! tasks in messages.",
    placement: "top",
  },
  {
    id: "notifications",
    target: "notifications",
    title: "Stay in the loop",
    body: "Mentions, assignments, and invites show up here so you never miss an update.",
    placement: "bottom",
  },
  {
    id: "members",
    target: "nav-members",
    title: "Invite your team",
    body: "Add teammates from Members and collaborate in the same workspace.",
    placement: "bottom",
  },
  {
    id: "done",
    title: "You’re all set",
    body: "That’s the tour. Create a project, invite a teammate, and start shipping.",
    placement: "center",
  },
];

export function tourStorageKey(userId: string) {
  return `${TOUR_STORAGE_PREFIX}${userId}`;
}

export function hasCompletedProductTour(userId: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(tourStorageKey(userId)) === "1";
  } catch {
    return true;
  }
}

export function markProductTourComplete(userId: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(tourStorageKey(userId), "1");
  } catch {
    // ignore quota / private mode
  }
}

export function resetProductTour(userId: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(tourStorageKey(userId));
  } catch {
    // ignore
  }
}

export const START_PRODUCT_TOUR_EVENT = "nexus:start-product-tour";

export function requestProductTour() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(START_PRODUCT_TOUR_EVENT));
}
