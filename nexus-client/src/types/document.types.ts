export interface Document {
  _id: string;
  workspaceId: string;
  projectId: string;
  title: string;
  content?: Record<string, unknown>; // TipTap JSON structure
  emoji: string;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}
