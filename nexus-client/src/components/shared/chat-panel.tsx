"use client";

import {
  FormEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { Hash, ListTodo, MessageCircle, Send, User } from "lucide-react";
import ChatService, {
  ChatMention,
  ChatMentionKind,
  ChatMessage,
  ChatSender,
} from "@/services/chat.service";
import SearchService from "@/services/search.service";
import { useMembers } from "@/hooks/use-members";
import { useProjects } from "@/hooks/use-projects";
import { useSocket, useSocketStatus } from "@/providers/socket-provider";
import { useAuthStore } from "@/store/auth.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import { cn, getInitials, timeAgo } from "@/lib/utils";
import { ChatMessageBody } from "@/components/shared/chat-message-body";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

const PANEL_WIDTH_KEY = "nexus-chat-panel-width";
const PANEL_MIN_WIDTH = 360;
const PANEL_MAX_WIDTH = 900;
const PANEL_DEFAULT_WIDTH = 448;

type MentionTrigger = "@" | "#" | "!";

interface MentionOption {
  kind: ChatMentionKind;
  id: string;
  name: string;
  label: string;
  projectId?: string;
}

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

function detectMentionTrigger(
  value: string,
  caret: number
): { trigger: MentionTrigger; query: string } | null {
  const before = value.slice(0, caret);
  const match = before.match(/([@#!])([^\s@#!]*)$/);
  if (!match) return null;
  return {
    trigger: match[1] as MentionTrigger,
    query: match[2] || "",
  };
}

interface ChatPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function resolveSender(message: ChatMessage): ChatSender | null {
  if (!message.senderId) return null;
  if (typeof message.senderId === "string") {
    return { _id: message.senderId, name: "Member" };
  }
  return message.senderId;
}

export function ChatPanel({ open, onOpenChange }: ChatPanelProps) {
  const socket = useSocket();
  const { isConnected, error: socketError } = useSocketStatus();
  const { user } = useAuthStore();
  const { currentWorkspace } = useWorkspaceStore();
  const workspaceId = currentWorkspace?._id;
  const workspaceSlug = currentWorkspace?.slug;

  const [draft, setDraft] = useState("");
  const [pendingMentions, setPendingMentions] = useState<ChatMention[]>([]);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionTrigger, setMentionTrigger] = useState<MentionTrigger | null>(
    null
  );
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionIndex, setMentionIndex] = useState(0);
  const [panelWidth, setPanelWidth] = useState(PANEL_DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: members = [] } = useMembers(workspaceId);
  const { data: projectsResult } = useProjects(workspaceId, { limit: 50 });
  const projects = projectsResult?.projects ?? [];

  const { data: searchHits } = useQuery({
    queryKey: ["chat-mention-search", workspaceId, mentionTrigger, mentionQuery],
    enabled:
      open &&
      Boolean(workspaceId) &&
      (mentionTrigger === "#" || mentionTrigger === "!"),
    queryFn: () => SearchService.search(workspaceId!, mentionQuery),
    staleTime: 15_000,
  });

  useEffect(() => {
    setPanelWidth(readStoredPanelWidth());
  }, []);

  const onPanelResizeStart = useCallback(
    (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const startWidth = panelWidth;
      setIsResizing(true);

      const onMove = (ev: globalThis.MouseEvent) => {
        setPanelWidth(clampPanelWidth(startWidth + (startX - ev.clientX)));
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

  const { data, isLoading } = useQuery({
    queryKey: ["chat", workspaceId],
    enabled: open && Boolean(workspaceId),
    queryFn: async () => {
      const result = await ChatService.getHistory(workspaceId!, {
        page: 1,
        limit: 50,
      });
      return {
        ...result,
        messages: [...result.messages].reverse(),
      };
    },
  });

  const messages = data?.messages ?? [];

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, open]);

  const mentionOptions = useMemo((): MentionOption[] => {
    if (!mentionTrigger) return [];
    const q = mentionQuery.toLowerCase();

    if (mentionTrigger === "@") {
      const people: MentionOption[] = [];
      for (const m of members) {
        const memberUser = typeof m.userId === "object" ? m.userId : null;
        if (!memberUser) continue;
        if (q && !memberUser.name.toLowerCase().includes(q)) continue;
        people.push({
          kind: "USER",
          id: memberUser._id,
          name: memberUser.name,
          label: `@${memberUser.name}`,
        });
        if (people.length >= 8) break;
      }
      return people;
    }

    if (mentionTrigger === "#") {
      const fromSearch = searchHits?.projects ?? [];
      const source =
        fromSearch.length > 0
          ? fromSearch
          : projects.map((p) => ({
              _id: p._id,
              name: p.name,
            }));
      return source
        .filter((p) => !q || p.name.toLowerCase().includes(q))
        .slice(0, 8)
        .map((p) => ({
          kind: "PROJECT" as const,
          id: p._id,
          name: p.name,
          label: `#${p.name}`,
        }));
    }

    // !
    return (searchHits?.tasks ?? [])
      .filter((t) => !q || t.title.toLowerCase().includes(q))
      .slice(0, 8)
      .map((t) => ({
        kind: "TASK" as const,
        id: t._id,
        name: t.title,
        label: `!${t.title}`,
        projectId: t.projectId,
      }));
  }, [
    mentionTrigger,
    mentionQuery,
    members,
    projects,
    searchHits?.projects,
    searchHits?.tasks,
  ]);

  useEffect(() => {
    setMentionIndex(0);
  }, [mentionOptions]);

  const syncMentionMenu = (value: string, caret?: number) => {
    const pos = caret ?? value.length;
    const detected = detectMentionTrigger(value, pos);
    if (detected) {
      setMentionOpen(true);
      setMentionTrigger(detected.trigger);
      setMentionQuery(detected.query);
    } else {
      setMentionOpen(false);
      setMentionTrigger(null);
      setMentionQuery("");
    }
  };

  const insertMention = (option: MentionOption) => {
    const el = inputRef.current;
    const value = draft;
    const caret = el?.selectionStart ?? value.length;
    const before = value.slice(0, caret);
    const after = value.slice(caret);
    const match = before.match(/([@#!])([^\s@#!]*)$/);
    if (!match) return;

    const replaced = before.replace(/([@#!])([^\s@#!]*)$/, `${option.label} `);
    const next = `${replaced}${after}`;
    setDraft(next);
    setPendingMentions((prev) => {
      const key = `${option.kind}:${option.id}`;
      if (prev.some((m) => `${m.kind}:${m.id}` === key)) return prev;
      return [
        ...prev,
        {
          kind: option.kind,
          id: option.id,
          label: option.label,
          ...(option.projectId ? { projectId: option.projectId } : {}),
        },
      ];
    });
    setMentionOpen(false);
    setMentionTrigger(null);
    setMentionQuery("");
    requestAnimationFrame(() => {
      const pos = replaced.length;
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  };

  const pruneMentionsForContent = (content: string, list: ChatMention[]) =>
    list.filter((m) => content.includes(m.label));

  const myId = user?._id;

  const handleSend = (event?: FormEvent) => {
    event?.preventDefault();
    const content = draft.trim();
    if (!content || !socket || !workspaceId) return;

    const mentions = pruneMentionsForContent(content, pendingMentions);
    socket.emit("send-message", {
      workspaceId,
      content,
      ...(mentions.length ? { mentions } : {}),
    });
    setDraft("");
    setPendingMentions([]);
    setMentionOpen(false);
    setMentionTrigger(null);
    setMentionQuery("");
  };

  const onDraftKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (mentionOpen && mentionOptions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionIndex((i) => (i + 1) % mentionOptions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionIndex(
          (i) => (i - 1 + mentionOptions.length) % mentionOptions.length
        );
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insertMention(mentionOptions[mentionIndex]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setMentionOpen(false);
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const menuTitle =
    mentionTrigger === "@"
      ? "People"
      : mentionTrigger === "#"
        ? "Projects"
        : mentionTrigger === "!"
          ? "Tasks"
          : "";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex flex-col gap-0 overflow-hidden p-0 !w-[var(--chat-panel-width)] !max-w-[min(100vw,var(--chat-panel-width))] data-[side=right]:!w-[var(--chat-panel-width)] data-[side=right]:sm:!max-w-[min(100vw,var(--chat-panel-width))]"
        style={
          {
            ["--chat-panel-width" as string]: `${panelWidth}px`,
            transition: isResizing ? "none" : undefined,
          } as CSSProperties
        }
      >
        <button
          type="button"
          aria-label="Resize chat panel"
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

        <SheetHeader className="border-b px-4 py-4 text-left">
          <SheetTitle className="flex items-center gap-2">
            <MessageCircle className="size-4" />
            Chat
            <span
              className={cn(
                "ml-auto size-2 rounded-full",
                isConnected ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
              )}
              title={isConnected ? "Connected" : "Connecting…"}
            />
          </SheetTitle>
          <SheetDescription>
            {currentWorkspace
              ? `Messages in ${currentWorkspace.name}`
              : "Real-time messages with your workspace members."}
            {!isConnected
              ? socketError
                ? ` · ${socketError}`
                : " · Connecting…"
              : null}
          </SheetDescription>
        </SheetHeader>

        <div
          ref={listRef}
          className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
        >
          {!workspaceId ? (
            <p className="text-sm text-muted-foreground">
              Open a workspace to start chatting.
            </p>
          ) : isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-4/5" />
              <Skeleton className="ml-auto h-14 w-3/5" />
              <Skeleton className="h-14 w-2/3" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full min-h-40 flex-col items-center justify-center text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://media.giphy.com/media/hvRJCLFzcasrR4ia7z/giphy.gif"
                alt="Waving hello"
                className="mb-3 size-28 object-contain"
                draggable={false}
              />
              <p className="text-sm text-muted-foreground">
                No messages yet. Say hello.
              </p>
            </div>
          ) : (
            messages.map((message) => {
              const sender = resolveSender(message);
              const senderId =
                typeof message.senderId === "string"
                  ? message.senderId
                  : message.senderId?._id;
              const mine = Boolean(myId && senderId === myId);

              return (
                <div
                  key={message._id}
                  className={cn(
                    "flex gap-2",
                    mine ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  {!mine ? (
                    <Avatar size="sm" className="mt-0.5 shrink-0">
                      {sender?.avatarUrl ? (
                        <AvatarImage
                          src={sender.avatarUrl}
                          alt={sender.name}
                        />
                      ) : null}
                      <AvatarFallback>
                        {getInitials(sender?.name || "U")}
                      </AvatarFallback>
                    </Avatar>
                  ) : null}

                  <div
                    className={cn(
                      "max-w-[78%] space-y-1",
                      mine ? "items-end text-right" : "items-start text-left"
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-baseline gap-2",
                        mine && "flex-row-reverse"
                      )}
                    >
                      <span className="text-xs font-medium">
                        {mine ? "You" : sender?.name || "Member"}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {timeAgo(message.createdAt)}
                      </span>
                    </div>
                    <div
                      className={cn(
                        "rounded-2xl px-3 py-2 text-sm break-words text-left",
                        mine
                          ? "rounded-br-md bg-emerald-600 text-white"
                          : "rounded-bl-md border border-border bg-muted/60 text-foreground"
                      )}
                    >
                      <ChatMessageBody
                        content={message.content}
                        mentions={message.mentions}
                        workspaceSlug={workspaceSlug}
                        isMine={mine}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSend}
          className="relative space-y-1.5 border-t p-3"
        >
          {mentionOpen && mentionOptions.length > 0 ? (
            <div className="absolute bottom-full left-3 right-3 z-20 mb-1 overflow-hidden rounded-lg border bg-popover shadow-lg">
              <p className="border-b px-3 py-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {menuTitle}
              </p>
              <ul className="max-h-44 overflow-y-auto py-1">
                {mentionOptions.map((option, index) => (
                  <li key={`${option.kind}-${option.id}`}>
                    <button
                      type="button"
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm",
                        index === mentionIndex
                          ? "bg-muted"
                          : "hover:bg-muted/70"
                      )}
                      onMouseDown={(ev) => {
                        ev.preventDefault();
                        insertMention(option);
                      }}
                      onMouseEnter={() => setMentionIndex(index)}
                    >
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        {option.kind === "USER" ? (
                          <User className="size-3.5" />
                        ) : option.kind === "PROJECT" ? (
                          <Hash className="size-3.5" />
                        ) : (
                          <ListTodo className="size-3.5" />
                        )}
                      </span>
                      <span className="truncate">{option.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex items-center gap-2">
            <Input
              ref={inputRef}
              value={draft}
              onChange={(e) => {
                const value = e.target.value;
                setDraft(value);
                setPendingMentions((prev) =>
                  pruneMentionsForContent(value, prev)
                );
                syncMentionMenu(value, e.target.selectionStart ?? value.length);
              }}
              onClick={(e) =>
                syncMentionMenu(
                  e.currentTarget.value,
                  e.currentTarget.selectionStart ?? e.currentTarget.value.length
                )
              }
              onKeyUp={(e) =>
                syncMentionMenu(
                  e.currentTarget.value,
                  e.currentTarget.selectionStart ?? e.currentTarget.value.length
                )
              }
              placeholder={
                isConnected ? "Type a message…" : "Connecting to chat…"
              }
              disabled={!isConnected || !workspaceId}
              onKeyDown={onDraftKeyDown}
              className="flex-1"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!draft.trim() || !isConnected || !workspaceId}
              aria-label="Send message"
            >
              <Send className="size-4" />
            </Button>
          </div>
          <p className="px-0.5 text-[11px] text-muted-foreground">
            Use <span className="font-medium">@</span> people ·{" "}
            <span className="font-medium">#</span> projects ·{" "}
            <span className="font-medium">!</span> tasks
          </p>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export default ChatPanel;
