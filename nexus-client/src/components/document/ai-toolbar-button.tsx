"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import AIService from "@/services/ai.service";
import { AI_MAX_INPUT_CHARS } from "@/lib/constants";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type AIEditorAction = "improve" | "summarize" | "continue";

export interface AIToolbarButtonProps {
  /** Returns currently selected editor text (or full document fallback). */
  getSelectedText: () => string;
  /** Replace selection (or document body) with AI output. */
  onReplace: (text: string) => void;
  /** Append AI continuation after selection / cursor. */
  onInsert?: (text: string) => void;
  disabled?: boolean;
}

/**
 * TipTap / editor AI actions menu.
 * Wires selection text into /ai/improve, /ai/summarize, /ai/continue.
 */
export function AIToolbarButton({
  getSelectedText,
  onReplace,
  onInsert,
  disabled,
}: AIToolbarButtonProps) {
  const [pending, setPending] = useState<AIEditorAction | null>(null);

  const run = async (action: AIEditorAction) => {
    const content = getSelectedText()?.trim() || "";
    if (!content) {
      toast.error("Select some text first, or ensure the editor has content.");
      return;
    }
    if (content.length > AI_MAX_INPUT_CHARS) {
      toast.error(`Selection exceeds ${AI_MAX_INPUT_CHARS} characters.`);
      return;
    }

    setPending(action);
    try {
      let result: string;
      if (action === "improve") result = await AIService.improve(content);
      else if (action === "summarize")
        result = await AIService.summarize(content);
      else result = await AIService.continue(content);

      if (action === "continue" && onInsert) {
        onInsert(result);
      } else {
        onReplace(result);
      }
      toast.success(
        action === "improve"
          ? "Writing improved"
          : action === "summarize"
            ? "Summary ready"
            : "Continuation inserted"
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPending(null);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || pending !== null}
          />
        }
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Sparkles className="size-3.5" />
        )}
        AI
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>AI Assistant</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={pending !== null}
            onClick={() => void run("improve")}
          >
            Improve writing
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={pending !== null}
            onClick={() => void run("summarize")}
          >
            Summarize selection
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={pending !== null}
            onClick={() => void run("continue")}
          >
            Continue writing
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default AIToolbarButton;
