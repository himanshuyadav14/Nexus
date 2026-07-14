"use client";

import Link from "next/link";
import { ChatMention } from "@/services/chat.service";
import { cn } from "@/lib/utils";

interface ChatMessageBodyProps {
  content: string;
  mentions?: ChatMention[];
  workspaceSlug?: string;
  isMine?: boolean;
}

type Segment =
  | { type: "text"; value: string }
  | { type: "mention"; mention: ChatMention };

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function segmentContent(content: string, mentions: ChatMention[]): Segment[] {
  if (!mentions.length) {
    return [{ type: "text", value: content }];
  }

  // Prefer longer labels first so nested prefixes don't steal matches.
  const sorted = [...mentions].sort(
    (a, b) => b.label.length - a.label.length
  );
  const pattern = sorted.map((m) => escapeRegExp(m.label)).join("|");
  if (!pattern) return [{ type: "text", value: content }];

  const regex = new RegExp(`(${pattern})`, "g");
  const parts = content.split(regex);
  const byLabel = new Map(sorted.map((m) => [m.label, m]));

  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      const mention = byLabel.get(part);
      if (mention) return { type: "mention" as const, mention };
      return { type: "text" as const, value: part };
    });
}

function mentionHref(
  mention: ChatMention,
  workspaceSlug?: string
): string | null {
  if (!workspaceSlug) return null;
  if (mention.kind === "PROJECT") {
    return `/workspace/${workspaceSlug}/projects/${mention.id}/tasks`;
  }
  if (mention.kind === "TASK" && mention.projectId) {
    return `/workspace/${workspaceSlug}/projects/${mention.projectId}/tasks?task=${mention.id}`;
  }
  return null;
}

function mentionClass(kind: ChatMention["kind"], isMine?: boolean) {
  if (kind === "USER") {
    return isMine
      ? "bg-white/20 text-white"
      : "bg-sky-500/15 text-sky-700 dark:text-sky-300";
  }
  if (kind === "PROJECT") {
    return isMine
      ? "bg-white/20 text-white"
      : "bg-violet-500/15 text-violet-700 dark:text-violet-300";
  }
  return isMine
    ? "bg-white/20 text-white"
    : "bg-amber-500/15 text-amber-800 dark:text-amber-300";
}

export function ChatMessageBody({
  content,
  mentions = [],
  workspaceSlug,
  isMine,
}: ChatMessageBodyProps) {
  const segments = segmentContent(content, mentions);

  return (
    <span className="whitespace-pre-wrap">
      {segments.map((segment, index) => {
        if (segment.type === "text") {
          return <span key={index}>{segment.value}</span>;
        }

        const { mention } = segment;
        const href = mentionHref(mention, workspaceSlug);
        const chipClass = cn(
          "inline rounded px-1 py-0.5 font-medium underline-offset-2",
          mentionClass(mention.kind, isMine),
          href && "cursor-pointer hover:underline"
        );

        if (href) {
          return (
            <Link
              key={`${mention.kind}-${mention.id}-${index}`}
              href={href}
              className={chipClass}
              onClick={(e) => e.stopPropagation()}
            >
              {mention.label}
            </Link>
          );
        }

        return (
          <span
            key={`${mention.kind}-${mention.id}-${index}`}
            className={chipClass}
          >
            {mention.label}
          </span>
        );
      })}
    </span>
  );
}

export default ChatMessageBody;
