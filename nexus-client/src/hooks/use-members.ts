import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { InviteMemberInput } from "@/lib/validators";
import { ApiSuccessResponse } from "@/types/api.types";
import {
  Invitation,
  Role,
  WorkspaceMember,
} from "@/types/workspace.types";

export function useMembers(workspaceId?: string) {
  return useQuery({
    queryKey: ["members", workspaceId],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      const res = await api.get<
        ApiSuccessResponse<{ members: WorkspaceMember[] }>
      >(`/workspaces/${workspaceId}/members`);
      return res.data.data.members;
    },
  });
}

export function useMyMembership(workspaceId?: string) {
  return useQuery({
    queryKey: ["membership", workspaceId, "me"],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      const res = await api.get<
        ApiSuccessResponse<{ membership: WorkspaceMember }>
      >(`/workspaces/${workspaceId}/members/me`);
      return res.data.data.membership;
    },
  });
}

export function usePendingInvitations(workspaceId?: string) {
  return useQuery({
    queryKey: ["invitations", workspaceId],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      const res = await api.get<
        ApiSuccessResponse<{ invitations: Invitation[] }>
      >(`/workspaces/${workspaceId}/invitations`);
      return res.data.data.invitations;
    },
  });
}

export function useInviteMember(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InviteMemberInput) => {
      const res = await api.post<
        ApiSuccessResponse<{
          invitation: Invitation;
          inviteLink: string;
          token: string;
        }>
      >(`/workspaces/${workspaceId}/invitations`, data);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invitations", workspaceId] });
      toast.success("Invitation created — copy the invite link to share");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateMemberRole(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      memberId,
      role,
    }: {
      memberId: string;
      role: Exclude<Role, "OWNER">;
    }) => {
      const res = await api.patch<
        ApiSuccessResponse<{ member: WorkspaceMember }>
      >(`/workspaces/${workspaceId}/members/${memberId}/role`, { role });
      return res.data.data.member;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
      toast.success("Member role updated");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (memberId: string) => {
      await api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", workspaceId] });
      toast.success("Member removed");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useRevokeInvitation(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invitationId: string) => {
      await api.delete(
        `/workspaces/${workspaceId}/invitations/${invitationId}`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invitations", workspaceId] });
      toast.success("Invitation revoked");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
