"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCreateWorkspace, useWorkspaces } from "@/hooks/use-workspace";
import {
  createWorkspaceSchema,
  CreateWorkspaceInput,
} from "@/lib/validators";
import { peekAuthNext } from "@/lib/auth-redirect";
import { ROLE_LABELS } from "@/lib/constants";
import { getErrorMessage, getInitials } from "@/lib/utils";
import InvitationService from "@/services/invitation.service";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/shared/brand-logo";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function OnboardingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: workspaces, isLoading } = useWorkspaces();
  const createWorkspace = useCreateWorkspace();

  const {
    data: pendingInvites = [],
    isLoading: invitesLoading,
  } = useQuery({
    queryKey: ["invitations", "mine"],
    queryFn: () => InvitationService.listMine(),
  });

  const acceptInvite = useMutation({
    mutationFn: (invitationId: string) =>
      InvitationService.acceptMine(invitationId),
    onSuccess: ({ workspace }) => {
      toast.success(`Joined ${workspace.name}`);
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["invitations", "mine"] });
      router.replace(`/workspace/${workspace.slug}/projects`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateWorkspaceInput>({
    resolver: zodResolver(createWorkspaceSchema),
  });

  // Pending invite accept from link should win over "create workspace"
  useEffect(() => {
    const next = peekAuthNext();
    if (next?.startsWith("/invite/")) {
      router.replace(next);
    }
  }, [router]);

  useEffect(() => {
    if (!isLoading && workspaces && workspaces.length > 0) {
      router.replace(`/workspace/${workspaces[0].slug}/projects`);
    }
  }, [isLoading, workspaces, router]);

  const onSubmit = (data: CreateWorkspaceInput) => {
    createWorkspace.mutate(data);
  };

  if (isLoading || invitesLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-500 border-t-transparent" />
      </div>
    );
  }

  if (workspaces && workspaces.length > 0) {
    return null;
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 py-12">
      <div className="mb-8 flex flex-col items-center text-center">
        <BrandLogo size="xl" className="mb-3" priority />
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {pendingInvites.length > 0
            ? "You have invitations"
            : "Create your workspace"}
        </h1>
        <p className="mt-1 max-w-sm text-sm text-neutral-500">
          {pendingInvites.length > 0
            ? "Accept an invite to join a team, or create your own workspace below."
            : "A workspace is where your team collaborates on projects, tasks, and documents."}
        </p>
      </div>

      <div className="flex w-full max-w-md flex-col gap-6">
        {pendingInvites.length > 0 ? (
          <div className="space-y-3 rounded-2xl border border-neutral-800 bg-neutral-950 p-4 sm:p-5">
            {pendingInvites.map((invite) => {
              const workspace = invite.workspaceId;
              const accepting =
                acceptInvite.isPending &&
                acceptInvite.variables === invite._id;

              return (
                <div
                  key={invite._id}
                  className="flex items-center gap-3 rounded-xl border border-neutral-800 bg-black/40 p-3"
                >
                  <Avatar className="size-10 rounded-lg">
                    {workspace?.logoUrl ? (
                      <AvatarImage
                        src={workspace.logoUrl}
                        alt={workspace.name}
                      />
                    ) : null}
                    <AvatarFallback className="rounded-lg text-sm">
                      {getInitials(workspace?.name || "W")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {workspace?.name || "Workspace"}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {invite.invitedBy?.name || "Someone"} ·{" "}
                      {ROLE_LABELS[invite.role] || invite.role}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    className="shrink-0 bg-white text-black hover:bg-neutral-200"
                    disabled={acceptInvite.isPending}
                    onClick={() => acceptInvite.mutate(invite._id)}
                  >
                    {accepting ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      "Accept"
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        ) : null}

        <main className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 p-6 sm:p-8">
          {pendingInvites.length > 0 ? (
            <p className="mb-4 text-xs font-medium tracking-wide text-neutral-500 uppercase">
              Or create your own
            </p>
          ) : null}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name" className="text-neutral-300">
                Workspace name
              </Label>
              <Input
                id="name"
                placeholder="Acme Inc"
                className="border-neutral-800 bg-black text-white placeholder:text-neutral-600 focus-visible:ring-neutral-500"
                {...register("name")}
                disabled={createWorkspace.isPending}
              />
              {errors.name && (
                <p className="text-xs font-medium text-red-500">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description" className="text-neutral-300">
                Description{" "}
                <span className="font-normal text-neutral-500">(optional)</span>
              </Label>
              <Textarea
                id="description"
                placeholder="What is this workspace for?"
                rows={3}
                className="resize-none border-neutral-800 bg-black text-white placeholder:text-neutral-600 focus-visible:ring-neutral-500"
                {...register("description")}
                disabled={createWorkspace.isPending}
              />
              {errors.description && (
                <p className="text-xs font-medium text-red-500">
                  {errors.description.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-white font-medium text-black hover:bg-neutral-200"
              disabled={createWorkspace.isPending}
            >
              {createWorkspace.isPending
                ? "Creating workspace..."
                : "Create workspace"}
            </Button>
          </form>
        </main>
      </div>
    </div>
  );
}
