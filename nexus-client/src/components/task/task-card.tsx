"use client";

import { Task } from "@/types/task.types";
import {
  TASK_LABEL_COLORS,
  TASK_LABEL_LABELS,
  TASK_PRIORITY_COLORS,
  TASK_PRIORITY_LABELS,
} from "@/lib/constants";
import { cn, formatDate, getInitials, isOverdue } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  isDragging?: boolean;
}

export function TaskCard({ task, onClick, isDragging }: TaskCardProps) {
  const assignee =
    task.assigneeId && typeof task.assigneeId === "object"
      ? task.assigneeId
      : null;
  const overdue =
    task.dueDate &&
    task.status !== "DONE" &&
    task.status !== "CANCELLED" &&
    isOverdue(task.dueDate);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-lg border bg-card p-3 text-left shadow-sm transition-shadow hover:shadow-md",
        isDragging && "opacity-90 shadow-lg ring-2 ring-neutral-400",
        overdue && "border-red-500/50"
      )}
    >
      <p className="line-clamp-2 text-sm font-medium leading-snug">
        {task.title}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            "text-[10px] font-semibold uppercase tracking-wide",
            TASK_PRIORITY_COLORS[task.priority]
          )}
        >
          {TASK_PRIORITY_LABELS[task.priority]}
        </span>

        {task.label && (
          <Badge
            variant="secondary"
            className={cn(
              "h-5 rounded-md px-1.5 text-[10px]",
              TASK_LABEL_COLORS[task.label]
            )}
          >
            {TASK_LABEL_LABELS[task.label]}
          </Badge>
        )}

        {overdue && (
          <Badge variant="destructive" className="h-5 rounded-md px-1.5 text-[10px]">
            Overdue
          </Badge>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        {task.dueDate ? (
          <span
            className={cn(
              "text-[11px] text-muted-foreground",
              overdue && "font-medium text-red-500"
            )}
          >
            {formatDate(task.dueDate)}
          </span>
        ) : (
          <span />
        )}

        {assignee ? (
          <Avatar size="sm">
            {assignee.avatarUrl ? (
              <AvatarImage src={assignee.avatarUrl} alt={assignee.name} />
            ) : null}
            <AvatarFallback>{getInitials(assignee.name)}</AvatarFallback>
          </Avatar>
        ) : null}
      </div>
    </button>
  );
}

export default TaskCard;
