import { api } from "@/lib/api";
import { ApiSuccessResponse } from "@/types/api.types";
import { Workspace } from "@/types/workspace.types";

export interface VerifiedInvitation {
  _id: string;
  email: string;
  role: "ADMIN" | "MEMBER";
  status: "PENDING" | "ACCEPTED" | "EXPIRED";
  expiresAt: string;
  createdAt: string;
  invitedBy: {
    _id: string;
    name: string;
    email: string;
  };
  workspaceId: {
    _id: string;
    name: string;
    slug: string;
    logoUrl?: string;
  };
}

const InvitationService = {
  verify: async (token: string): Promise<VerifiedInvitation> => {
    const res = await api.get<
      ApiSuccessResponse<{ invitation: VerifiedInvitation }>
    >(`/invitations/verify/${encodeURIComponent(token)}`);
    return res.data.data.invitation;
  },

  listMine: async (): Promise<VerifiedInvitation[]> => {
    const res = await api.get<
      ApiSuccessResponse<{ invitations: VerifiedInvitation[] }>
    >("/invitations/mine");
    return res.data.data.invitations;
  },

  accept: async (token: string): Promise<{ workspace: Workspace }> => {
    const res = await api.post<
      ApiSuccessResponse<{ workspace: Workspace }>
    >("/invitations/accept", { token });
    return res.data.data;
  },

  acceptMine: async (
    invitationId: string
  ): Promise<{ workspace: Workspace }> => {
    const res = await api.post<
      ApiSuccessResponse<{ workspace: Workspace }>
    >("/invitations/accept-mine", { invitationId });
    return res.data.data;
  },
};

export default InvitationService;
