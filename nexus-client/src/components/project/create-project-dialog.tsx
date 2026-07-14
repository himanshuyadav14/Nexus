"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { createProjectSchema } from "@/lib/validators";
import { useCreateProject } from "@/hooks/use-projects";
import { useUIStore } from "@/store/ui.store";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

const EMOJI_OPTIONS = ["📁", "🚀", "💼", "🎯", "🛠️", "📊", "💡", "🔥"];
const COLOR_OPTIONS = [
  "#111111",
  "#6b7280",
  "#ffffff",
  "#22c55e",
  "#eab308",
  "#ef4444",
];

interface CreateProjectDialogProps {
  workspaceId: string;
}

export function CreateProjectDialog({ workspaceId }: CreateProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const createProject = useCreateProject(workspaceId);
  const { activeModal, closeModal } = useUIStore();

  useEffect(() => {
    if (activeModal.type === "createProject") {
      setOpen(true);
      closeModal();
    }
  }, [activeModal, closeModal]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<{
    name: string;
    description?: string;
    emoji: string;
    color: string;
  }>({
    defaultValues: {
      name: "",
      description: "",
      emoji: "📁",
      color: "#111111",
    },
  });

  const emoji = watch("emoji");
  const color = watch("color");

  const onSubmit = (data: {
    name: string;
    description?: string;
    emoji: string;
    color: string;
  }) => {
    const parsed = createProjectSchema.safeParse(data);
    if (!parsed.success) {
      return;
    }
    createProject.mutate(parsed.data, {
      onSuccess: () => {
        reset();
        setOpen(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button data-tour="create-project" />}>
        <Plus className="size-4" />
        New project
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create project</DialogTitle>
          <DialogDescription>
            Add a new project to this workspace.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Marketing website"
              {...register("name", { required: "Project name is required" })}
              disabled={createProject.isPending}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={2}
              className="resize-none"
              placeholder="Optional description"
              {...register("description")}
              disabled={createProject.isPending}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Icon</Label>
            <div className="flex flex-wrap gap-1.5">
              {EMOJI_OPTIONS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setValue("emoji", e)}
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
                  onClick={() => setValue("color", c)}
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

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={createProject.isPending}>
              {createProject.isPending ? "Creating..." : "Create project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateProjectDialog;
