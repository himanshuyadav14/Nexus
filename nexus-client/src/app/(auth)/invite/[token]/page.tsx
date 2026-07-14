"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import { toast } from "sonner";
import InvitationService from "@/services/invitation.service";
import { useAuthStore } from "@/store/auth.store";
import { stashAuthNext } from "@/lib/auth-redirect";
import { ROLE_LABELS } from "@/lib/constants";
import { getErrorMessage, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function InviteAcceptPage() {
  const params = useParams();
  const router = useRouter();
  const token = decodeURIComponent(params.token as string);
  const { isAuthenticated, user } = useAuthStore();
  const [accepted, setAccepted] = useState(false);

  const nextPath = `/invite/${token}`;

  useEffect(() => {
    stashAuthNext(nextPath);
  }, [nextPath]);

  const {
    data: invitation,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["invite-verify", token],
    queryFn: () => InvitationService.verify(token),
    enabled: Boolean(token),
    retry: false,
  });

  const acceptMutation = useMutation({
    mutationFn: () => InvitationService.accept(token),
    onSuccess: ({ workspace }) => {
      setAccepted(true);
      toast.success(`Joined ${workspace.name}`);
      router.push(`/workspace/${workspace.slug}/projects`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });

  const emailMismatch =
    Boolean(user?.email) &&
    Boolean(invitation?.email) &&
    user!.email.toLowerCase() !== invitation!.email.toLowerCase();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="mx-auto h-14 w-14 rounded-xl" />
        <Skeleton className="mx-auto h-6 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    );
  }

  if (isError || !invitation) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h1 className="text-xl font-bold tracking-tight text-white">
          Invitation unavailable
        </h1>
        <p className="text-sm text-neutral-500">
          {getErrorMessage(error) ||
            "This invite link is invalid, expired, or already used."}
        </p>
        <Button
          variant="outline"
          className="border-neutral-800 bg-black text-white hover:bg-neutral-900"
          render={<Link href="/login" />}
        >
          Go to login
        </Button>
      </div>
    );
  }

  const workspace = invitation.workspaceId;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <Avatar size="lg" className="size-14 rounded-xl">
          {workspace.logoUrl ? (
            <AvatarImage src={workspace.logoUrl} alt={workspace.name} />
          ) : null}
          <AvatarFallback className="rounded-xl text-lg">
            {getInitials(workspace.name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Join {workspace.name}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {invitation.invitedBy?.name || "A teammate"} invited you as{" "}
            <span className="text-neutral-300">
              {ROLE_LABELS[invitation.role] || invitation.role}
            </span>
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-neutral-800 bg-black/40 px-3 py-2 text-sm text-neutral-400">
        Invite sent to{" "}
        <span className="font-medium text-neutral-200">{invitation.email}</span>
      </div>

      {!isAuthenticated ? (
        <div className="flex flex-col gap-2">
          <Button
            className="w-full"
            render={
              <Link href={`/login?next=${encodeURIComponent(nextPath)}`} />
            }
            onClick={() => stashAuthNext(nextPath)}
          >
            <LogIn className="size-4" />
            Log in to accept
          </Button>
          <Button
            variant="outline"
            className="w-full border-neutral-800 bg-black text-white hover:bg-neutral-900"
            render={
              <Link href={`/register?next=${encodeURIComponent(nextPath)}`} />
            }
            onClick={() => stashAuthNext(nextPath)}
          >
            <UserPlus className="size-4" />
            Create an account
          </Button>
        </div>
      ) : emailMismatch ? (
        <div className="space-y-3">
          <p className="text-sm text-amber-500/90">
            You&apos;re signed in as{" "}
            <span className="font-medium">{user?.email}</span>, but this invite
            was sent to {invitation.email}. Switch accounts to accept.
          </p>
          <Button
            variant="outline"
            className="w-full border-neutral-800 bg-black text-white hover:bg-neutral-900"
            render={
              <Link href={`/login?next=${encodeURIComponent(nextPath)}`} />
            }
            onClick={() => stashAuthNext(nextPath)}
          >
            Switch account
          </Button>
        </div>
      ) : (
        <Button
          className="w-full"
          disabled={acceptMutation.isPending || accepted}
          onClick={() => acceptMutation.mutate()}
        >
          {acceptMutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Joining…
            </>
          ) : (
            "Accept invitation"
          )}
        </Button>
      )}
    </div>
  );
}
