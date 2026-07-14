"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSocket } from "@/providers/socket-provider";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useUIStore } from "@/store/ui.store";
import { ChatMessage, ChatHistoryResult } from "@/services/chat.service";
import { Notification } from "@/types/notification.types";

/**
 * Subscribes to realtime socket events and syncs TanStack Query / toasts.
 */
export function useSocketSync() {
  const socket = useSocket();
  const queryClient = useQueryClient();
  const params = useParams();
  const { currentWorkspace, currentProject } = useWorkspaceStore();
  const activeTaskId = useUIStore((s) => s.activeTaskId);

  const workspaceId = currentWorkspace?._id;
  const projectIdFromRoute = params.projectId as string | undefined;
  const projectId = projectIdFromRoute || currentProject?._id;

  useEffect(() => {
    if (!socket) return;

    const onMessageReceived = (message: ChatMessage) => {
      const messageWorkspaceId =
        typeof message.workspaceId === "string"
          ? message.workspaceId
          : String(message.workspaceId);

      if (!workspaceId || messageWorkspaceId !== workspaceId) return;

      queryClient.setQueryData<ChatHistoryResult>(
        ["chat", workspaceId],
        (prev) => {
          if (!prev) {
            return {
              messages: [message],
              pagination: {
                page: 1,
                limit: 50,
                total: 1,
                totalPages: 1,
                hasNextPage: false,
                hasPrevPage: false,
              },
            };
          }

          if (prev.messages.some((m) => m._id === message._id)) {
            return prev;
          }

          return {
            ...prev,
            messages: [...prev.messages, message],
            pagination: {
              ...prev.pagination,
              total: prev.pagination.total + 1,
            },
          };
        }
      );
    };

    const onTaskUpdated = (payload: {
      projectId?: string;
      action?: string;
    }) => {
      const targetProjectId = payload?.projectId || projectId;
      if (!workspaceId || !targetProjectId) {
        if (workspaceId) {
          queryClient.invalidateQueries({ queryKey: ["tasks", workspaceId] });
        }
        return;
      }

      queryClient.invalidateQueries({
        queryKey: ["tasks", workspaceId, targetProjectId],
      });
      queryClient.invalidateQueries({
        queryKey: ["dashboard", workspaceId],
      });
    };

    const onNotificationReceived = (notification: Notification) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      if (notification?.message) {
        toast.info(notification.message);
      }
    };

    const onCommentAdded = (payload: {
      taskId?: string;
      projectId?: string;
    }) => {
      const taskId = payload?.taskId;
      if (!taskId) return;
      if (!activeTaskId || activeTaskId !== taskId) return;

      queryClient.invalidateQueries({ queryKey: ["comments", taskId] });
    };

    socket.on("message-received", onMessageReceived);
    socket.on("task-updated", onTaskUpdated);
    socket.on("notification-received", onNotificationReceived);
    socket.on("comment-added", onCommentAdded);

    return () => {
      socket.off("message-received", onMessageReceived);
      socket.off("task-updated", onTaskUpdated);
      socket.off("notification-received", onNotificationReceived);
      socket.off("comment-added", onCommentAdded);
    };
  }, [socket, queryClient, workspaceId, projectId, activeTaskId]);
}

export default useSocketSync;
