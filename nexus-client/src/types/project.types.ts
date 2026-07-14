export interface Project {
  _id: string;
  workspaceId: string;
  name: string;
  description?: string;
  emoji: string;
  color: string;
  createdBy: string;
  updatedBy?: string;
  isArchived: boolean;
  isStarred?: boolean; // Pinned state (can be dynamically appended or calculated based on workspaceMember profile metadata)
  createdAt: string;
  updatedAt: string;
}
