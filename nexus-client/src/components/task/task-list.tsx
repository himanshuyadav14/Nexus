"use client";

import { Task } from "@/types/task.types";
import {
  TASK_LABEL_COLORS,
  TASK_LABEL_LABELS,
  TASK_PRIORITY_COLORS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from "@/lib/constants";
import { cn, formatDate, getInitials, isOverdue } from "@/lib/utils";
import { PaginationMeta } from "@/types/api.types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface TaskListProps {
  tasks: Task[];
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onTaskClick: (task: Task) => void;
  isLoading?: boolean;
}

export function TaskList({
  tasks,
  pagination,
  onPageChange,
  onTaskClick,
  isLoading,
}: TaskListProps) {
  if (!isLoading && tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-16 text-center">
        <p className="font-medium">No tasks found</p>
        <p className="text-sm text-muted-foreground">
          Create a task or adjust your filters
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Title</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">Priority</th>
              <th className="hidden px-4 py-2.5 font-medium sm:table-cell">
                Label
              </th>
              <th className="hidden px-4 py-2.5 font-medium md:table-cell">
                Assignee
              </th>
              <th className="hidden px-4 py-2.5 font-medium lg:table-cell">
                Due
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tasks.map((task) => {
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
                <tr
                  key={task._id}
                  className="cursor-pointer bg-background hover:bg-muted/30"
                  onClick={() => onTaskClick(task)}
                >
                  <td className="px-4 py-3">
                    <p className="font-medium">{task.title}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {TASK_STATUS_LABELS[task.status]}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 text-xs font-semibold uppercase",
                      TASK_PRIORITY_COLORS[task.priority]
                    )}
                  >
                    {TASK_PRIORITY_LABELS[task.priority]}
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    {task.label ? (
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[10px]",
                          TASK_LABEL_COLORS[task.label]
                        )}
                      >
                        {TASK_LABEL_LABELS[task.label]}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    {assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar size="sm">
                          {assignee.avatarUrl ? (
                            <AvatarImage
                              src={assignee.avatarUrl}
                              alt={assignee.name}
                            />
                          ) : null}
                          <AvatarFallback>
                            {getInitials(assignee.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate text-xs">{assignee.name}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Unassigned</span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "hidden px-4 py-3 lg:table-cell",
                      overdue && "font-medium text-red-500"
                    )}
                  >
                    {task.dueDate ? formatDate(task.dueDate) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages} ·{" "}
            {pagination.total} tasks
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrevPage}
              onClick={() => onPageChange?.(pagination.page - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!pagination.hasNextPage}
              onClick={() => onPageChange?.(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskList;
