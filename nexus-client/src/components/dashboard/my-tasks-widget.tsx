"use client";

import Link from "next/link";
import { Task } from "@/types/task.types";
import { TASK_STATUS_LABELS } from "@/lib/constants";
import { formatDate, isOverdue } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface MyTasksWidgetProps {
  workspaceSlug: string;
  tasks?: Task[];
  isLoading?: boolean;
}

export function MyTasksWidget({
  workspaceSlug,
  tasks = [],
  isLoading,
}: MyTasksWidgetProps) {
  return (
    <section className="rounded-xl border p-4">
      <h2 className="mb-3 text-sm font-semibold tracking-tight">My tasks</h2>
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No tasks assigned to you
        </p>
      ) : (
        <ul className="divide-y">
          {tasks.map((task) => {
            const overdue =
              task.dueDate &&
              task.status !== "DONE" &&
              task.status !== "CANCELLED" &&
              isOverdue(task.dueDate);
            return (
              <li key={task._id} className="py-2.5 first:pt-0 last:pb-0">
                <Link
                  href={`/workspace/${workspaceSlug}/projects/${task.projectId}/tasks?task=${task._id}`}
                  className="block rounded-lg px-1 py-0.5 transition-colors hover:bg-muted/50"
                >
                  <p className="truncate text-sm font-medium">{task.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary" className="font-normal">
                      {TASK_STATUS_LABELS[task.status] || task.status}
                    </Badge>
                    {task.dueDate ? (
                      <span
                        className={
                          overdue
                            ? "text-xs text-red-600"
                            : "text-xs text-muted-foreground"
                        }
                      >
                        Due {formatDate(task.dueDate)}
                      </span>
                    ) : null}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default MyTasksWidget;
