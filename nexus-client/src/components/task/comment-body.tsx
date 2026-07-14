"use client";

import type { ReactNode } from "react";
import { CommentUser } from "@/services/comment.service";

const URL_REGEX = /(https?:\/\/[^\s]+)/g;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface CommentBodyProps {
  content: string;
  mentions?: CommentUser[] | string[];
  mentionEveryone?: boolean;
}

/**
 * Renders comment text with highlighted @mentions and clickable http(s) links.
 */
export function CommentBody({
  content,
  mentions = [],
  mentionEveryone = false,
}: CommentBodyProps) {
  if (!content?.trim()) return null;

  const mentionLabels = [
    ...(mentionEveryone ? ["@Everyone"] : []),
    ...mentions
      .map((m) => (typeof m === "object" && m?.name ? `@${m.name}` : null))
      .filter((v): v is string => Boolean(v)),
  ].sort((a, b) => b.length - a.length);

  const mentionPattern =
    mentionLabels.length > 0
      ? new RegExp(
          `(${mentionLabels.map(escapeRegExp).join("|")})`,
          "g"
        )
      : null;

  const chunks: ReactNode[] = [];
  let key = 0;

  const pushTextWithMentions = (text: string) => {
    if (!mentionPattern || mentionLabels.length === 0) {
      chunks.push(<span key={key++}>{text}</span>);
      return;
    }

    const parts = text.split(mentionPattern);
    for (const part of parts) {
      if (!part) continue;
      if (mentionLabels.includes(part)) {
        chunks.push(
          <span
            key={key++}
            className="rounded bg-emerald-500/15 px-1 py-0.5 font-medium text-emerald-700 dark:text-emerald-300"
          >
            {part}
          </span>
        );
      } else {
        chunks.push(<span key={key++}>{part}</span>);
      }
    }
  };

  const segments = content.split(URL_REGEX);
  for (const segment of segments) {
    if (!segment) continue;
    if (/^https?:\/\//.test(segment)) {
      chunks.push(
        <a
          key={key++}
          href={segment}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-emerald-600 underline underline-offset-2 hover:text-emerald-500 dark:text-emerald-400"
        >
          {segment}
        </a>
      );
    } else {
      pushTextWithMentions(segment);
    }
  }

  return (
    <p className="mt-1.5 text-sm whitespace-pre-wrap break-words text-foreground/90">
      {chunks}
    </p>
  );
}

export default CommentBody;
