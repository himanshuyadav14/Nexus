"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, Link2, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import {
  useMembers,
  useMyMembership,
  usePendingInvitations,
  useInviteMember,
  useUpdateMemberRole,
  useRemoveMember,
  useRevokeInvitation,
} from "@/hooks/use-members";
import { useWorkspace } from "@/hooks/use-workspace";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useAuthStore } from "@/store/auth.store";
import {
  inviteMemberSchema,
} from "@/lib/validators";
import { ROLE_LABELS } from "@/lib/constants";
import { getInitials, formatDate } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { WorkspaceSettingsNav } from "@/components/workspace/workspace-settings-nav";

export default function MembersSettingsPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const { data: workspace, isLoading: wsLoading } = useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;

  const { myRole, setRole } = useWorkspaceStore();
  const { user } = useAuthStore();
  const { data: membership } = useMyMembership(workspaceId);
  const effectiveRole = myRole || membership?.role || null;
  const canManage = effectiveRole === "OWNER" || effectiveRole === "ADMIN";

  useEffect(() => {
    if (membership?.role) setRole(membership.role);
  }, [membership, setRole]);

  const { data: members, isLoading: membersLoading } = useMembers(workspaceId);
  const { data: invitations } = usePendingInvitations(
    canManage ? workspaceId : undefined
  );

  const inviteMember = useInviteMember(workspaceId || "");
  const updateRole = useUpdateMemberRole(workspaceId || "");
  const removeMember = useRemoveMember(workspaceId || "");
  const revokeInvite = useRevokeInvitation(workspaceId || "");

  const [lastInviteLink, setLastInviteLink] = useState<string | null>(null);
  const [inviteRole, setInviteRole] = useState<"ADMIN" | "MEMBER">("MEMBER");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ email: string }>({
    resolver: zodResolver(
      inviteMemberSchema.pick({ email: true })
    ),
  });

  const onInvite = (data: { email: string }) => {
    if (!workspaceId) return;
    inviteMember.mutate(
      { email: data.email, role: inviteRole },
      {
        onSuccess: (result) => {
          setLastInviteLink(result.inviteLink);
          reset({ email: "" });
        },
      }
    );
  };

  const copyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Invite link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  if (wsLoading || !workspace) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-10 p-6">
      <div className="space-y-4">
        <WorkspaceSettingsNav workspaceSlug={workspaceSlug} />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
          <p className="text-sm text-muted-foreground">
            Manage who has access to {workspace.name}
          </p>
        </div>
      </div>

      {/* Invite form */}
      {canManage && (
        <section className="space-y-4">
          <h2 className="text-sm font-medium">Invite member</h2>
          <form
            onSubmit={handleSubmit(onInvite)}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="colleague@company.com"
                {...register("email")}
                disabled={inviteMember.isPending}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="w-full sm:w-36 space-y-1.5">
              <Label>Role</Label>
              <Select
                value={inviteRole}
                onValueChange={(v) => {
                  if (v === "ADMIN" || v === "MEMBER") setInviteRole(v);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MEMBER">Member</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={inviteMember.isPending}>
              <UserPlus className="size-4" />
              {inviteMember.isPending ? "Inviting..." : "Invite"}
            </Button>
          </form>

          {lastInviteLink && (
            <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
              <Link2 className="size-4 shrink-0 text-muted-foreground" />
              <code className="flex-1 truncate text-xs">{lastInviteLink}</code>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => copyLink(lastInviteLink)}
              >
                <Copy className="size-3.5" />
                Copy link
              </Button>
            </div>
          )}
        </section>
      )}

      {/* Members table */}
      <section className="space-y-4">
        <h2 className="text-sm font-medium">
          Team members{" "}
          <span className="text-muted-foreground font-normal">
            ({members?.length ?? 0})
          </span>
        </h2>

        {membersLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Member</th>
                  <th className="px-4 py-2.5 font-medium">Role</th>
                  <th className="px-4 py-2.5 font-medium hidden sm:table-cell">
                    Joined
                  </th>
                  {canManage && (
                    <th className="px-4 py-2.5 font-medium text-right">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {(members || []).map((member) => {
                  const memberUser =
                    typeof member.userId === "object" ? member.userId : null;
                  const isSelf = memberUser?._id === user?._id;
                  const isOwner = member.role === "OWNER";

                  return (
                    <tr key={member._id} className="bg-background">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar size="sm">
                            {memberUser?.avatarUrl ? (
                              <AvatarImage
                                src={memberUser.avatarUrl}
                                alt={memberUser.name}
                              />
                            ) : null}
                            <AvatarFallback>
                              {getInitials(memberUser?.name || "?")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {memberUser?.name}
                              {isSelf ? (
                                <span className="ml-1 text-xs text-muted-foreground">
                                  (you)
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {memberUser?.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {canManage && !isOwner && !isSelf ? (
                          <Select
                            value={member.role}
                            onValueChange={(v) => {
                              if (v === "ADMIN" || v === "MEMBER") {
                                updateRole.mutate({
                                  memberId: member._id,
                                  role: v,
                                });
                              }
                            }}
                          >
                            <SelectTrigger size="sm" className="w-28">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="MEMBER">Member</SelectItem>
                              <SelectItem value="ADMIN">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant="secondary">
                            {ROLE_LABELS[member.role] || member.role}
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                        {formatDate(member.joinedAt)}
                      </td>
                      {canManage && (
                        <td className="px-4 py-3 text-right">
                          {!isOwner && !isSelf ? (
                            <AlertDialog>
                              <AlertDialogTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive hover:text-destructive"
                                  />
                                }
                              >
                                Remove
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Remove member?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {memberUser?.name} will lose access to this
                                    workspace immediately.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    variant="destructive"
                                    onClick={() =>
                                      removeMember.mutate(member._id)
                                    }
                                  >
                                    Remove
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Pending invitations */}
      {canManage && invitations && invitations.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm font-medium">
            Pending invitations{" "}
            <span className="text-muted-foreground font-normal">
              ({invitations.length})
            </span>
          </h2>
          <div className="overflow-hidden rounded-xl border divide-y">
            {invitations.map((invite) => (
              <div
                key={invite._id}
                className="flex items-center gap-3 px-4 py-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{invite.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {ROLE_LABELS[invite.role]} · expires{" "}
                    {formatDate(invite.expiresAt)}
                  </p>
                </div>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => revokeInvite.mutate(invite._id)}
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
