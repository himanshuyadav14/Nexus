"use client";

import { useRouter } from "next/navigation";
import { Check, Circle } from "lucide-react";
import { Notification } from "@/types/notification.types";
import { cn, timeAgo } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface NotificationItemProps {
  notification: Notification;
  workspaceSlug?: string;
  onMarkRead: (id: string) => void;
  onNavigate?: () => void;
}

export function NotificationItem({
  notification,
  workspaceSlug,
  onMarkRead,
  onNavigate,
}: NotificationItemProps) {
  const router = useRouter();

  const handleClick = () => {
    if (!notification.isRead) {
      onMarkRead(notification._id);
    }

    if (workspaceSlug) {
      if (notification.type === "INVITATION_ACCEPTED") {
        router.push(`/workspace/${workspaceSlug}/settings/members`);
      } else if (notification.type === "CHAT_MENTIONED") {
        router.push(`/workspace/${workspaceSlug}`);
      } else {
        // TASK_ASSIGNED / COMMENT_MENTIONED — projects board is the best safe destination
        router.push(`/workspace/${workspaceSlug}/projects`);
      }
    }

    onNavigate?.();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted/70",
        !notification.isRead && "bg-muted/40"
      )}
    >
      <span className="mt-1.5 shrink-0">
        {notification.isRead ? (
          <Circle className="size-2 text-muted-foreground/40" />
        ) : (
          <span className="block size-2 rounded-full bg-red-500" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug">{notification.message}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {timeAgo(notification.createdAt)}
        </p>
      </div>

      {!notification.isRead ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="shrink-0"
          title="Mark as read"
          onClick={(e) => {
            e.stopPropagation();
            onMarkRead(notification._id);
          }}
        >
          <Check className="size-3.5" />
        </Button>
      ) : null}
    </div>
  );
}

export default NotificationItem;
