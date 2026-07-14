"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Loader2, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createTaskSchema } from "@/lib/validators";
import {
  TASK_LABEL_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from "@/lib/constants";
import { useCreateTask } from "@/hooks/use-tasks";
import AIService from "@/services/ai.service";
import { getErrorMessage } from "@/lib/utils";
import { useUIStore } from "@/store/ui.store";
import { WorkspaceMember } from "@/types/workspace.types";
import { TaskLabel, TaskPriority, TaskStatus } from "@/types/task.types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CreateTaskDialogProps {
  workspaceId: string;
  projectId: string;
  members?: WorkspaceMember[];
}

type FormState = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  label: TaskLabel | "";
  assigneeId: string;
  dueDate: string;
};

const NONE = "__none__";

export function CreateTaskDialog({
  workspaceId,
  projectId,
  members = [],
}: CreateTaskDialogProps) {
  const [open, setOpen] = useState(false);
  const [aiPending, setAiPending] = useState(false);
  const createTask = useCreateTask(workspaceId, projectId);
  const { activeModal, closeModal } = useUIStore();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormState>({
    defaultValues: {
      title: "",
      description: "",
      status: "TODO",
      priority: "MEDIUM",
      label: "",
      assigneeId: "",
      dueDate: "",
    },
  });

  useEffect(() => {
    if (activeModal.type === "createTask") {
      const payloadProjectId = activeModal.payload?.projectId as
        | string
        | undefined;
      if (!payloadProjectId || payloadProjectId === projectId) {
        setOpen(true);
        closeModal();
      }
    }
  }, [activeModal, projectId, closeModal]);

  const status = watch("status");
  const priority = watch("priority");
  const label = watch("label");
  const assigneeId = watch("assigneeId");
  const title = watch("title");

  const onSubmit = (data: FormState) => {
    const parsed = createTaskSchema.safeParse({
      title: data.title,
      description: data.description || undefined,
      status: data.status,
      priority: data.priority,
      label: data.label || null,
      assigneeId: data.assigneeId || null,
      dueDate: data.dueDate || null,
    });
    if (!parsed.success) return;

    createTask.mutate(parsed.data, {
      onSuccess: () => {
        reset();
        setOpen(false);
      },
    });
  };

  const generateDescription = async () => {
    const taskTitle = title?.trim();
    if (!taskTitle) {
      toast.error("Enter a title first");
      return;
    }
    setAiPending(true);
    try {
      const result = await AIService.generateTaskDescription(taskTitle);
      setValue("description", result);
      toast.success("Description generated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setAiPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        New task
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create task</DialogTitle>
          <DialogDescription>
            Add a task to this project board.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              {...register("title", { required: "Title is required" })}
              disabled={createTask.isPending}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="description">Description</Label>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={
                  createTask.isPending || aiPending || !title?.trim()
                }
                onClick={() => void generateDescription()}
              >
                {aiPending ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <Sparkles className="size-3" />
                )}
                AI
              </Button>
            </div>
            <Textarea
              id="description"
              rows={2}
              className="resize-none"
              {...register("description")}
              disabled={createTask.isPending || aiPending}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) =>
                  v && setValue("status", v as TaskStatus)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TASK_STATUS_LABELS).map(([k, l]) => (
                    <SelectItem key={k} value={k}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={priority}
                onValueChange={(v) =>
                  v && setValue("priority", v as TaskPriority)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TASK_PRIORITY_LABELS).map(([k, l]) => (
                    <SelectItem key={k} value={k}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Label</Label>
              <Select
                value={label || NONE}
                onValueChange={(v) =>
                  setValue("label", !v || v === NONE ? "" : (v as TaskLabel))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {Object.entries(TASK_LABEL_LABELS).map(([k, l]) => (
                    <SelectItem key={k} value={k}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Assignee</Label>
              <Select
                value={assigneeId || NONE}
                onValueChange={(v) =>
                  setValue("assigneeId", !v || v === NONE ? "" : v)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Unassigned</SelectItem>
                  {members.map((m) => {
                    const user =
                      typeof m.userId === "object" ? m.userId : null;
                    if (!user) return null;
                    return (
                      <SelectItem key={m._id} value={user._id}>
                        {user.name}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dueDate">Due date</Label>
            <Input
              id="dueDate"
              type="date"
              {...register("dueDate")}
              disabled={createTask.isPending}
            />
          </div>

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={createTask.isPending}>
              {createTask.isPending ? "Creating..." : "Create task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateTaskDialog;
