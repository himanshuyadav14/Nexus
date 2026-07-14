export interface Workspace {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  owner: string;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type Role = "OWNER" | "ADMIN" | "MEMBER";

export interface WorkspaceMember {
  _id: string;
  workspaceId: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    avatarUrl?: string;
  };
  role: Role;
  joinedAt: string;
}

export interface Invitation {
  _id: string;
  workspaceId: string;
  invitedBy: {
    _id: string;
    name: string;
    email: string;
  };
  email: string;
  role: "ADMIN" | "MEMBER";
  status: "PENDING" | "ACCEPTED" | "EXPIRED";
  expiresAt: string;
  createdAt: string;
}
