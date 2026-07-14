"use client";

import { Activity } from "@/types/activity.types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials, timeAgo } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const ACTION_LABELS: Record<string, string> = {
  TASK_CREATED: "created task",
  TASK_UPDATED: "updated task",
  TASK_STATUS_CHANGED: "moved task",
  TASK_ASSIGNED: "assigned task",
  TASK_DELETED: "deleted task",
  DOC_CREATED: "created document",
  DOC_UPDATED: "updated document",
  DOC_DELETED: "deleted document",
  FILE_UPLOADED: "uploaded",
  FILE_DELETED: "deleted file",
  MEMBER_JOINED: "joined",
  MEMBER_REMOVED: "removed member",
  MEMBER_ROLE_CHANGED: "changed role for",
  PROJECT_CREATED: "created project",
  PROJECT_UPDATED: "updated project",
  PROJECT_ARCHIVED: "archived project",
};

function targetName(activity: Activity): string {
  const meta = activity.metadata ?? {};
  const name =
    (typeof meta.name === "string" && meta.name) ||
    (typeof meta.title === "string" && meta.title) ||
    null;

  if (
    activity.type === "TASK_STATUS_CHANGED" &&
    typeof meta.from === "string" &&
    typeof meta.to === "string"
  ) {
    return `${name ?? "task"} (${meta.from} → ${meta.to})`;
  }

  if (activity.type === "MEMBER_JOINED") return "the workspace";

  return name ?? activity.entityType.toLowerCase();
}

interface ActivityWidgetProps {
  activities: Activity[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export function ActivityWidget({
  activities,
  isLoading,
  emptyMessage = "No recent activity",
}: ActivityWidgetProps) {
  if (isLoading) {
    return (
      <ul className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <li key={i} className="flex items-center gap-3">
            <Skeleton className="size-8 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (activities.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="divide-y">
      {activities.map((activity) => {
        const actor = activity.actorId;
        const action = ACTION_LABELS[activity.type] ?? "updated";
        const target = targetName(activity);

        return (
          <li
            key={activity._id}
            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
          >
            <Avatar size="sm">
              {actor?.avatarUrl ? (
                <AvatarImage src={actor.avatarUrl} alt={actor.name} />
              ) : null}
              <AvatarFallback>
                {getInitials(actor?.name ?? "?")}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="text-sm leading-snug">
                <span className="font-medium">{actor?.name ?? "Someone"}</span>{" "}
                <span className="text-muted-foreground">{action}</span>{" "}
                <span className="font-medium">{target}</span>
              </p>
              <Badge variant="secondary" className="mt-1.5 font-normal">
                {timeAgo(activity.createdAt)}
              </Badge>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
