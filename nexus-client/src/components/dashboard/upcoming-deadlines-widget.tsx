"use client";

import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { Task } from "@/types/task.types";
import { formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface UpcomingDeadlinesWidgetProps {
  workspaceSlug: string;
  tasks?: Task[];
  isLoading?: boolean;
}

export function UpcomingDeadlinesWidget({
  workspaceSlug,
  tasks = [],
  isLoading,
}: UpcomingDeadlinesWidgetProps) {
  return (
    <section className="rounded-xl border p-4">
      <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <CalendarClock className="size-3.5" />
        Upcoming deadlines
      </h2>
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Nothing due in the next 7 days
        </p>
      ) : (
        <ul className="divide-y">
          {tasks.map((task) => (
            <li key={task._id} className="py-2.5 first:pt-0 last:pb-0">
              <Link
                href={`/workspace/${workspaceSlug}/projects/${task.projectId}/tasks?task=${task._id}`}
                className="flex items-center justify-between gap-2 rounded-lg px-1 py-0.5 transition-colors hover:bg-muted/50"
              >
                <span className="truncate text-sm font-medium">
                  {task.title}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {task.dueDate ? formatDate(task.dueDate) : "—"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default UpcomingDeadlinesWidget;
