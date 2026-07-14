"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, Trash2 } from "lucide-react";
import {
  updateProjectSchema,
  UpdateProjectInput,
} from "@/lib/validators";
import { Project } from "@/types/project.types";
import {
  useUpdateProject,
  useDeleteProject,
  useToggleArchiveProject,
} from "@/hooks/use-projects";
import { useWorkspaceStore } from "@/store/workspace.store";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const EMOJI_OPTIONS = ["📁", "🚀", "💼", "🎯", "🛠️", "📊", "💡", "🔥"];
const COLOR_OPTIONS = [
  "#111111",
  "#6b7280",
  "#ffffff",
  "#22c55e",
  "#eab308",
  "#ef4444",
];

interface ProjectSettingsFormProps {
  workspaceId: string;
  project: Project;
}

export function ProjectSettingsForm({
  workspaceId,
  project,
}: ProjectSettingsFormProps) {
  const { myRole } = useWorkspaceStore();
  const canManage = myRole === "OWNER" || myRole === "ADMIN";

  const updateProject = useUpdateProject(workspaceId, project._id);
  const deleteProject = useDeleteProject(workspaceId);
  const toggleArchive = useToggleArchiveProject(workspaceId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<UpdateProjectInput>({
    resolver: zodResolver(updateProjectSchema),
    defaultValues: {
      name: project.name,
      description: project.description || "",
      emoji: project.emoji,
      color: project.color,
    },
  });

  useEffect(() => {
    reset({
      name: project.name,
      description: project.description || "",
      emoji: project.emoji,
      color: project.color,
    });
  }, [project, reset]);

  const emoji = watch("emoji");
  const color = watch("color");

  const onSubmit = (data: UpdateProjectInput) => {
    updateProject.mutate(data);
  };

  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            {...register("name")}
            disabled={updateProject.isPending}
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
            className="resize-none"
            {...register("description")}
            disabled={updateProject.isPending}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Icon</Label>
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_OPTIONS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setValue("emoji", e, { shouldDirty: true })}
                className={`flex size-9 items-center justify-center rounded-lg text-lg transition-colors ${
                  emoji === e
                    ? "bg-primary/10 ring-2 ring-primary"
                    : "hover:bg-muted"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Color</Label>
            <div className="flex flex-wrap gap-1.5">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setValue("color", c, { shouldDirty: true })}
                className={`size-7 rounded-full transition-transform border ${
                  c === "#ffffff" ? "border-neutral-300" : "border-transparent"
                } ${
                  color === c ? "scale-110 ring-2 ring-offset-2 ring-neutral-900" : ""
                }`}
                style={{ backgroundColor: c }}
                aria-label={c}
              />
            ))}
          </div>
        </div>

        <Button
          type="submit"
          disabled={!isDirty || updateProject.isPending}
        >
          {updateProject.isPending ? "Saving..." : "Save changes"}
        </Button>
      </form>

      {canManage && (
        <section className="space-y-4 rounded-xl border border-destructive/30 p-4">
          <div>
            <h2 className="text-sm font-medium text-destructive">Danger zone</h2>
            <p className="text-sm text-muted-foreground">
              Archive hides this project from the active list. Delete removes it
              permanently.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={toggleArchive.isPending}
              onClick={() => toggleArchive.mutate(project._id)}
            >
              <Archive className="size-4" />
              {project.isArchived ? "Restore project" : "Archive project"}
            </Button>

            <AlertDialog>
              <AlertDialogTrigger
                render={<Button variant="destructive" size="sm" />}
              >
                <Trash2 className="size-4" />
                Delete project
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete project?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete <strong>{project.name}</strong>
                    . This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    disabled={deleteProject.isPending}
                    onClick={() => deleteProject.mutate(project._id)}
                  >
                    {deleteProject.isPending ? "Deleting..." : "Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>
      )}
    </div>
  );
}

export default ProjectSettingsForm;
