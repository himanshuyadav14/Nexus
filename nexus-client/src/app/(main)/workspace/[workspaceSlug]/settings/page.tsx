"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Trash2 } from "lucide-react";
import {
  useWorkspace,
  useUpdateWorkspace,
  useUpdateWorkspaceLogo,
  useDeleteWorkspace,
} from "@/hooks/use-workspace";
import { useMyMembership } from "@/hooks/use-members";
import { useWorkspaceStore } from "@/store/workspace.store";
import {
  updateWorkspaceSchema,
  UpdateWorkspaceInput,
} from "@/lib/validators";
import { getInitials } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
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

export default function WorkspaceSettingsPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const { myRole, setWorkspace, setRole } = useWorkspaceStore();
  const { data: workspace, isLoading } = useWorkspace(workspaceSlug);

  const workspaceId = workspace?._id || "";
  const { data: membership } = useMyMembership(workspaceId || undefined);
  const updateWorkspace = useUpdateWorkspace(workspaceId);
  const updateLogo = useUpdateWorkspaceLogo(workspaceId);
  const deleteWorkspace = useDeleteWorkspace(workspaceId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const effectiveRole = myRole || membership?.role || null;
  const canEdit = effectiveRole === "OWNER" || effectiveRole === "ADMIN";
  const canDelete = effectiveRole === "OWNER";

  useEffect(() => {
    if (membership?.role) setRole(membership.role);
  }, [membership, setRole]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateWorkspaceInput>({
    resolver: zodResolver(updateWorkspaceSchema),
  });

  useEffect(() => {
    if (workspace) {
      setWorkspace(workspace);
      reset({
        name: workspace.name,
        description: workspace.description || "",
      });
      setPreview(workspace.logoUrl || null);
    }
  }, [workspace, reset, setWorkspace]);

  const onSubmit = (data: UpdateWorkspaceInput) => {
    if (!workspaceId) return;
    updateWorkspace.mutate(data);
  };

  const onLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !workspaceId) return;
    setPreview(URL.createObjectURL(file));
    updateLogo.mutate(file);
  };

  if (isLoading || !workspace) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-10 p-6">
      <div className="space-y-4">
        <WorkspaceSettingsNav workspaceSlug={workspaceSlug} />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Workspace settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage general settings for {workspace.name}
          </p>
        </div>
      </div>

      {/* Logo */}
      <section className="space-y-4">
        <h2 className="text-sm font-medium">Logo</h2>
        <div className="flex items-center gap-4">
          <Avatar size="lg" className="rounded-xl size-16">
            {preview ? <AvatarImage src={preview} alt={workspace.name} /> : null}
            <AvatarFallback className="rounded-xl text-lg">
              {getInitials(workspace.name)}
            </AvatarFallback>
          </Avatar>
          {canEdit && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={onLogoChange}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateLogo.isPending}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="size-4" />
                {updateLogo.isPending ? "Uploading..." : "Change logo"}
              </Button>
            </>
          )}
        </div>
      </section>

      {/* General */}
      <section className="space-y-4">
        <h2 className="text-sm font-medium">General</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              disabled={!canEdit || updateWorkspace.isPending}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={3}
              disabled={!canEdit || updateWorkspace.isPending}
              className="resize-none"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {canEdit && (
            <Button
              type="submit"
              disabled={!isDirty || updateWorkspace.isPending}
            >
              {updateWorkspace.isPending ? "Saving..." : "Save changes"}
            </Button>
          )}
        </form>
      </section>

      {/* Danger zone */}
      {canDelete && (
        <section className="space-y-4 rounded-xl border border-destructive/30 p-4">
          <div>
            <h2 className="text-sm font-medium text-destructive">Danger zone</h2>
            <p className="text-sm text-muted-foreground">
              Permanently delete this workspace and all of its data. This cannot
              be undone.
            </p>
          </div>

          <AlertDialog>
            <AlertDialogTrigger
              render={<Button variant="destructive" size="sm" />}
            >
              <Trash2 className="size-4" />
              Delete workspace
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete workspace?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete <strong>{workspace.name}</strong>{" "}
                  and remove all members. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  disabled={deleteWorkspace.isPending}
                  onClick={() => deleteWorkspace.mutate()}
                >
                  {deleteWorkspace.isPending ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>
      )}
    </div>
  );
}
