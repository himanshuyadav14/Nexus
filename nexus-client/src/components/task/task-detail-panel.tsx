"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useForm } from "react-hook-form";
import { formatDistanceToNow } from "date-fns";
import { Loader2, Paperclip, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Task, TaskLabel, TaskPriority, TaskStatus } from "@/types/task.types";
import { WorkspaceMember } from "@/types/workspace.types";
import {
  TASK_LABEL_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from "@/lib/constants";
import { useDeleteTask, useUpdateTask } from "@/hooks/use-tasks";
import {
  useAddComment,
  useDeleteComment,
  useTaskComments,
} from "@/hooks/use-comments";
import {
  CommentAttachment,
  TaskComment,
} from "@/services/comment.service";
import FileService from "@/services/file.service";
import AIService from "@/services/ai.service";
import { useAuthStore } from "@/store/auth.store";
import { useUIStore } from "@/store/ui.store";
import {
  formatDate,
  getErrorMessage,
  getInitials,
  isOverdue,
} from "@/lib/utils";
import { CommentBody } from "@/components/task/comment-body";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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

const NONE = "__none__";
const PANEL_WIDTH_KEY = "nexus-task-panel-width";
const PANEL_MIN_WIDTH = 360;
const PANEL_MAX_WIDTH = 900;
const PANEL_DEFAULT_WIDTH = 448;

function clampPanelWidth(width: number) {
  const max =
    typeof window !== "undefined"
      ? Math.min(PANEL_MAX_WIDTH, window.innerWidth - 32)
      : PANEL_MAX_WIDTH;
  return Math.min(Math.max(width, PANEL_MIN_WIDTH), max);
}

function readStoredPanelWidth() {
  if (typeof window === "undefined") return PANEL_DEFAULT_WIDTH;
  const raw = window.localStorage.getItem(PANEL_WIDTH_KEY);
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed)
    ? clampPanelWidth(parsed)
    : PANEL_DEFAULT_WIDTH;
}

interface TaskDetailPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  workspaceId: string;
  projectId: string;
  members?: WorkspaceMember[];
}

function commentAuthor(comment: TaskComment) {
  if (typeof comment.userId === "object" && comment.userId) {
    return comment.userId;
  }
  return { _id: String(comment.userId || ""), name: "Member", avatarUrl: "" };
}

type MentionOption =
  | { kind: "everyone" }
  | { kind: "user"; id: string; name: string };

export function TaskDetailPanel({
  open,
  onOpenChange,
  task,
  workspaceId,
  projectId,
  members = [],
}: TaskDetailPanelProps) {
  const updateTask = useUpdateTask(workspaceId, projectId);
  const deleteTask = useDeleteTask(workspaceId, projectId);
  const { user } = useAuthStore();
  const setActiveTaskId = useUIStore((s) => s.setActiveTaskId);
  const [aiPending, setAiPending] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [mentionIds, setMentionIds] = useState<string[]>([]);
  const [mentionEveryone, setMentionEveryone] = useState(false);
  const [attachments, setAttachments] = useState<CommentAttachment[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [panelWidth, setPanelWidth] = useState(PANEL_DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dragDepthRef = useRef(0);

  useEffect(() => {
    setPanelWidth(readStoredPanelWidth());
  }, []);

  const onPanelResizeStart = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const startWidth = panelWidth;
      setIsResizing(true);

      const onMove = (ev: MouseEvent) => {
        const next = clampPanelWidth(startWidth + (startX - ev.clientX));
        setPanelWidth(next);
      };

      const onUp = () => {
        setIsResizing(false);
        document.body.style.removeProperty("cursor");
        document.body.style.removeProperty("user-select");
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        setPanelWidth((w) => {
          window.localStorage.setItem(PANEL_WIDTH_KEY, String(w));
          return w;
        });
      };

      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    },
    [panelWidth]
  );

  const taskId = task?._id;
  const { data: comments = [], isLoading: commentsLoading } = useTaskComments(
    workspaceId,
    projectId,
    open ? taskId : null
  );
  const addComment = useAddComment(workspaceId, projectId, taskId || "");
  const deleteComment = useDeleteComment(
    workspaceId,
    projectId,
    taskId || ""
  );

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      title: "",
      description: "",
      status: "TODO" as TaskStatus,
      priority: "MEDIUM" as TaskPriority,
      label: "" as TaskLabel | "",
      assigneeId: "",
      dueDate: "",
    },
  });

  useEffect(() => {
    if (open && taskId) {
      setActiveTaskId(taskId);
    } else {
      setActiveTaskId(null);
    }
    return () => setActiveTaskId(null);
  }, [open, taskId, setActiveTaskId]);

  useEffect(() => {
    if (!task) return;
    const nextAssigneeId =
      task.assigneeId && typeof task.assigneeId === "object"
        ? task.assigneeId._id
        : "";
    reset({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
      label: task.label || "",
      assigneeId: nextAssigneeId || "",
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    });
    setCommentDraft("");
    setMentionIds([]);
    setMentionEveryone(false);
    setAttachments([]);
    setMentionOpen(false);
    setDragOver(false);
    dragDepthRef.current = 0;
  }, [task, reset]);

  const status = watch("status");
  const priority = watch("priority");
  const label = watch("label");
  const assigneeId = watch("assigneeId");
  const title = watch("title");

  const memberOptions = useMemo(() => {
    return members
      .map((m) => {
        const memberUser = typeof m.userId === "object" ? m.userId : null;
        if (!memberUser || memberUser._id === user?._id) return null;
        return { id: memberUser._id, name: memberUser.name };
      })
      .filter((v): v is { id: string; name: string } => Boolean(v));
  }, [members, user?._id]);

  const filteredMentions = useMemo(() => {
    const q = mentionQuery.toLowerCase();
    const options: MentionOption[] = [{ kind: "everyone" }];
    for (const m of memberOptions) {
      if (!q || m.name.toLowerCase().includes(q)) {
        options.push({ kind: "user", id: m.id, name: m.name });
      }
    }
    if (q && !"everyone".includes(q) && q !== "@") {
      return options.filter(
        (o) =>
          o.kind === "user" ||
          "everyone".startsWith(q) ||
          q === "everyone"
      );
    }
    return options;
  }, [memberOptions, mentionQuery]);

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

  const onSave = handleSubmit((data) => {
    if (!task) return;
    updateTask.mutate({
      taskId: task._id,
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        label: data.label || null,
        assigneeId: data.assigneeId || null,
        dueDate: data.dueDate || null,
      },
    });
  });

  const syncMentionMenu = (value: string, caret?: number) => {
    const pos = caret ?? value.length;
    const before = value.slice(0, pos);
    const match = before.match(/@([^\s@]*)$/);
    if (match) {
      setMentionOpen(true);
      setMentionQuery(match[1] || "");
    } else {
      setMentionOpen(false);
      setMentionQuery("");
    }
  };

  const insertMention = (option: MentionOption) => {
    const el = textareaRef.current;
    const value = commentDraft;
    const caret = el?.selectionStart ?? value.length;
    const before = value.slice(0, caret);
    const after = value.slice(caret);
    const match = before.match(/@([^\s@]*)$/);
    if (!match) return;

    const token =
      option.kind === "everyone" ? "@Everyone" : `@${option.name}`;
    const replaced = before.replace(/@([^\s@]*)$/, `${token} `);
    const next = `${replaced}${after}`;
    setCommentDraft(next);

    if (option.kind === "everyone") {
      setMentionEveryone(true);
    } else {
      setMentionIds((prev) =>
        prev.includes(option.id) ? prev : [...prev, option.id]
      );
    }

    setMentionOpen(false);
    setMentionQuery("");
    requestAnimationFrame(() => {
      const pos = replaced.length;
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  };

  const uploadCommentImages = async (files: FileList | File[]) => {
    if (!taskId) return;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) {
      toast.error("Only image files are supported in comments");
      return;
    }

    setUploadingImage(true);
    try {
      for (const file of list) {
        const uploaded = await FileService.upload(
          workspaceId,
          projectId,
          file
        );
        setAttachments((prev) => [
          ...prev,
          {
            url: uploaded.url,
            publicId: uploaded.publicId,
            name: uploaded.name,
            mimeType: uploaded.mimeType,
          },
        ]);
      }
      toast.success(
        list.length === 1 ? "Image attached" : `${list.length} images attached`
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploadingImage(false);
    }
  };

  const onImageSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    event.target.value = "";
    if (!files?.length) return;
    await uploadCommentImages(files);
  };

  const onComposerDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    if (event.dataTransfer.types.includes("Files")) {
      setDragOver(true);
    }
  };

  const onComposerDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setDragOver(false);
    }
  };

  const onComposerDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.types.includes("Files")) {
      event.dataTransfer.dropEffect = "copy";
    }
  };

  const onComposerDrop = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setDragOver(false);
    if (addComment.isPending || uploadingImage) return;
    const files = event.dataTransfer.files;
    if (files?.length) {
      void uploadCommentImages(files);
    }
  };

  const onSubmitComment = (event?: FormEvent) => {
    event?.preventDefault();
    const content = commentDraft.trim();
    if ((!content && attachments.length === 0) || !taskId) return;

    addComment.mutate(
      {
        content,
        mentionIds: mentionEveryone ? [] : mentionIds,
        mentionEveryone,
        attachments,
      },
      {
        onSuccess: () => {
          setCommentDraft("");
          setMentionIds([]);
          setMentionEveryone(false);
          setAttachments([]);
          setMentionOpen(false);
        },
      }
    );
  };

  const canSubmitComment =
    Boolean(taskId) &&
    !addComment.isPending &&
    !uploadingImage &&
    (commentDraft.trim().length > 0 || attachments.length > 0);

  const overdue =
    task?.dueDate &&
    task.status !== "DONE" &&
    task.status !== "CANCELLED" &&
    isOverdue(task.dueDate);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="overflow-y-auto !w-[var(--task-panel-width)] !max-w-[min(100vw,var(--task-panel-width))] data-[side=right]:!w-[var(--task-panel-width)] data-[side=right]:sm:!max-w-[min(100vw,var(--task-panel-width))]"
        style={
          {
            ["--task-panel-width" as string]: `${panelWidth}px`,
            transition: isResizing ? "none" : undefined,
          } as React.CSSProperties
        }
      >
        <button
          type="button"
          aria-label="Resize panel"
          title="Drag to resize"
          onMouseDown={onPanelResizeStart}
          className="group absolute top-0 left-0 z-30 hidden h-full w-3 -translate-x-1/2 cursor-col-resize items-center justify-center sm:flex"
        >
          <span
            className={`h-16 w-1 rounded-full bg-muted-foreground/40 transition-opacity group-hover:bg-emerald-500 group-hover:opacity-100 ${
              isResizing ? "bg-emerald-500 opacity-100" : "opacity-70"
            }`}
          />
        </button>
        {task ? (
          <>
            <SheetHeader>
              <SheetTitle>Task details</SheetTitle>
              <SheetDescription>
                {overdue
                  ? `Overdue · due ${formatDate(task.dueDate!)}`
                  : task.dueDate
                    ? `Due ${formatDate(task.dueDate)}`
                    : "No due date"}
              </SheetDescription>
            </SheetHeader>

            <form onSubmit={onSave} className="flex flex-col gap-4 px-4 pb-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register("title", { required: true })} />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={aiPending || !title?.trim()}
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
                  rows={4}
                  className="resize-none"
                  {...register("description")}
                  disabled={aiPending}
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
                      const memberUser =
                        typeof m.userId === "object" ? m.userId : null;
                      if (!memberUser) return null;
                      return (
                        <SelectItem key={m._id} value={memberUser._id}>
                          {memberUser.name}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dueDate">Due date</Label>
                <Input id="dueDate" type="date" {...register("dueDate")} />
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button type="button" variant="destructive" size="sm" />
                    }
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete task?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This permanently deletes &quot;{task.title}&quot;.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        onClick={() =>
                          deleteTask.mutate(task._id, {
                            onSuccess: () => onOpenChange(false),
                          })
                        }
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button type="submit" disabled={updateTask.isPending}>
                  {updateTask.isPending ? "Saving..." : "Save changes"}
                </Button>
              </div>
            </form>

            <div className="border-t px-4 py-4">
              <h3 className="mb-3 text-sm font-semibold tracking-tight">
                Comments & Activity
              </h3>

              <div className="mb-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {commentsLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : comments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No comments yet. Start the discussion.
                  </p>
                ) : (
                  comments.map((comment) => {
                    const author = commentAuthor(comment);
                    const isAuthor = user?._id === author._id;
                    return (
                      <div
                        key={comment._id}
                        className="group flex gap-2.5 rounded-lg border bg-muted/20 p-2.5"
                      >
                        <Avatar size="sm" className="mt-0.5 shrink-0">
                          {author.avatarUrl ? (
                            <AvatarImage
                              src={author.avatarUrl}
                              alt={author.name}
                            />
                          ) : null}
                          <AvatarFallback>
                            {getInitials(author.name || "U")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">
                                {author.name}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {formatDistanceToNow(
                                  new Date(comment.createdAt),
                                  { addSuffix: true }
                                )}
                              </p>
                            </div>
                            {isAuthor ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                                title="Delete comment"
                                disabled={deleteComment.isPending}
                                onClick={() =>
                                  deleteComment.mutate(comment._id)
                                }
                              >
                                <Trash2 className="size-3.5 text-destructive" />
                              </Button>
                            ) : null}
                          </div>
                          <CommentBody
                            content={comment.content}
                            mentions={comment.mentions}
                            mentionEveryone={comment.mentionEveryone}
                          />
                          {comment.attachments &&
                          comment.attachments.length > 0 ? (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {comment.attachments.map((att) => (
                                <a
                                  key={att.url}
                                  href={att.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block overflow-hidden rounded-md border"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={att.url}
                                    alt={att.name || "Attachment"}
                                    className="h-20 w-20 object-cover"
                                  />
                                </a>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={onSubmitComment}
                onDragEnter={onComposerDragEnter}
                onDragLeave={onComposerDragLeave}
                onDragOver={onComposerDragOver}
                onDrop={onComposerDrop}
                className={`relative space-y-2 rounded-lg border border-transparent p-2 transition-colors ${
                  dragOver
                    ? "border-dashed border-emerald-500/60 bg-emerald-500/5"
                    : ""
                }`}
              >
                {dragOver ? (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/80 text-sm font-medium text-emerald-600">
                    Drop images to attach
                  </div>
                ) : null}
                <Textarea
                  ref={textareaRef}
                  rows={3}
                  className="min-h-[5rem] field-sizing-fixed resize-y"
                  placeholder="Write a comment… Use @ to mention, or drop images"
                  value={commentDraft}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCommentDraft(value);
                    syncMentionMenu(value, e.target.selectionStart);
                  }}
                  onKeyUp={(e) => {
                    const target = e.currentTarget;
                    syncMentionMenu(target.value, target.selectionStart);
                  }}
                  disabled={addComment.isPending}
                />

                {mentionOpen && filteredMentions.length > 0 ? (
                  <div className="absolute bottom-[calc(100%-0.5rem)] left-0 z-20 w-full max-w-sm overflow-hidden rounded-lg border bg-popover shadow-lg">
                    <p className="border-b px-3 py-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      Mention
                    </p>
                    <ul className="max-h-40 overflow-y-auto py-1">
                      {filteredMentions.map((option) => (
                        <li key={option.kind === "everyone" ? "everyone" : option.id}>
                          <button
                            type="button"
                            className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              insertMention(option);
                            }}
                          >
                            {option.kind === "everyone" ? (
                              <>
                                <span className="flex size-6 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-semibold text-emerald-600">
                                  @
                                </span>
                                Everyone
                              </>
                            ) : (
                              <>
                                <Avatar size="sm">
                                  <AvatarFallback>
                                    {getInitials(option.name)}
                                  </AvatarFallback>
                                </Avatar>
                                {option.name}
                              </>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {attachments.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((att) => (
                      <div
                        key={att.url}
                        className="relative overflow-hidden rounded-md border"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={att.url}
                          alt={att.name || "Pending"}
                          className="h-16 w-16 object-cover"
                        />
                        <button
                          type="button"
                          className="absolute top-0.5 right-0.5 flex size-5 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white"
                          onClick={() =>
                            setAttachments((prev) =>
                              prev.filter((a) => a.url !== att.url)
                            )
                          }
                          aria-label="Remove attachment"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="flex items-center justify-between gap-2">
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => void onImageSelected(e)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Attach image"
                      title="Attach image"
                      disabled={uploadingImage || addComment.isPending}
                      onClick={() => fileInputRef.current?.click()}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {uploadingImage ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Paperclip className="size-4" />
                      )}
                    </Button>
                  </div>
                  <Button type="submit" size="sm" disabled={!canSubmitComment}>
                    {addComment.isPending ? "Posting..." : "Comment"}
                  </Button>
                </div>
              </form>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

export default TaskDetailPanel;
