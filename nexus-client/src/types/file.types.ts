export interface File {
  _id: string;
  workspaceId: string;
  projectId: string;
  uploadedBy: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  name: string;
  url: string;
  publicId: string;
  mimeType: string;
  size: number;
  createdAt: string;
}
