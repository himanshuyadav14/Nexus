"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check, CloudOff, Download, Loader2 } from "lucide-react";
import { useWorkspace } from "@/hooks/use-workspace";
import {
  useDeleteDocument,
  useDocument,
  useUpdateDocument,
  useUpdateDocumentContent,
} from "@/hooks/use-documents";
import { DocumentEditor } from "@/components/document/document-editor";
import {
  downloadMarkdown,
  tipTapJsonToMarkdown,
} from "@/lib/tiptap-markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const EMOJI_OPTIONS = [
  "📄",
  "📝",
  "📋",
  "📘",
  "📗",
  "📕",
  "💡",
  "🧠",
  "🧭",
  "✨",
  "🎯",
  "📌",
];

type SaveStatus = "idle" | "saving" | "saved" | "error";

export default function DocumentEditorPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const projectId = params.projectId as string;
  const docId = params.docId as string;

  const { data: workspace } = useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;

  const { data: document, isLoading } = useDocument(
    workspaceId,
    projectId,
    docId
  );
  const updateDocument = useUpdateDocument(
    workspaceId || "",
    projectId,
    docId
  );
  const updateContent = useUpdateDocumentContent(
    workspaceId || "",
    projectId,
    docId
  );
  const deleteDocument = useDeleteDocument(workspaceId || "", projectId);

  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("📄");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [editorKey, setEditorKey] = useState(0);

  const titleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestContent = useRef<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (!document) return;
    setTitle(document.title);
    setEmoji(document.emoji || "📄");
    latestContent.current =
      (document.content as Record<string, unknown>) || null;
    setEditorKey((k) => k + 1);
  }, [document?._id]);

  const scheduleTitleSave = useCallback(
    (nextTitle: string) => {
      if (!workspaceId) return;
      if (titleTimer.current) clearTimeout(titleTimer.current);
      titleTimer.current = setTimeout(() => {
        const trimmed = nextTitle.trim();
        if (!trimmed || trimmed === document?.title) return;
        setSaveStatus("saving");
        updateDocument.mutate(
          { title: trimmed },
          {
            onSuccess: () => setSaveStatus("saved"),
            onError: () => setSaveStatus("error"),
          }
        );
      }, 800);
    },
    [document?.title, updateDocument, workspaceId]
  );

  const scheduleContentSave = useCallback(
    (content: Record<string, unknown>) => {
      if (!workspaceId) return;
      latestContent.current = content;
      if (contentTimer.current) clearTimeout(contentTimer.current);
      setSaveStatus("saving");
      contentTimer.current = setTimeout(() => {
        updateContent.mutate(content, {
          onSuccess: () => setSaveStatus("saved"),
          onError: () => setSaveStatus("error"),
        });
      }, 1500);
    },
    [updateContent, workspaceId]
  );

  const exportMarkdown = () => {
    const content =
      latestContent.current ||
      (document?.content as Record<string, unknown>) ||
      {};
    const markdown = tipTapJsonToMarkdown(content);
    const safeName = (title || document?.title || "document")
      .replace(/[^\w\-]+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60);
    downloadMarkdown(safeName || "document", markdown);
  };

  if (!workspaceId || isLoading || !document) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-[420px] w-full rounded-xl" />
      </div>
    );
  }

  const docsHref = `/workspace/${workspaceSlug}/projects/${projectId}/documents`;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={docsHref}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to documents
        </Link>

        <div className="flex items-center gap-2">
          <SaveStatusBadge status={saveStatus} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportMarkdown}
          >
            <Download className="size-3.5" />
            Export Markdown
          </Button>
          <AlertDialog>
            <AlertDialogTrigger
              render={<Button type="button" variant="destructive" size="sm" />}
            >
              Delete
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete document?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently deletes &quot;{document.title}&quot;.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => deleteDocument.mutate(docId)}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="flex items-start gap-2">
        <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11 shrink-0 text-xl"
              />
            }
          >
            {emoji}
          </PopoverTrigger>
          <PopoverContent className="w-56" align="start">
            <div className="grid grid-cols-6 gap-1">
              {EMOJI_OPTIONS.map((e) => (
                <button
                  key={e}
                  type="button"
                  className="flex size-8 items-center justify-center rounded-md text-lg hover:bg-muted"
                  onClick={() => {
                    setEmoji(e);
                    setEmojiOpen(false);
                    if (e !== document.emoji) {
                      setSaveStatus("saving");
                      updateDocument.mutate(
                        { emoji: e },
                        {
                          onSuccess: () => setSaveStatus("saved"),
                          onError: () => setSaveStatus("error"),
                        }
                      );
                    }
                  }}
                >
                  {e}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            scheduleTitleSave(e.target.value);
          }}
          className="h-11 border-0 bg-transparent px-1 text-2xl font-semibold tracking-tight shadow-none focus-visible:ring-0"
          placeholder="Untitled"
        />
      </div>

      <DocumentEditor
        key={editorKey}
        content={
          (document.content as Record<string, unknown>) || undefined
        }
        onChange={scheduleContentSave}
      />
    </div>
  );
}

function SaveStatusBadge({ status }: { status: SaveStatus }) {
  if (status === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" />
        Saving…
      </span>
    );
  }
  if (status === "saved") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
        <Check className="size-3.5" />
        Saved
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-red-600">
        <CloudOff className="size-3.5" />
        Save failed
      </span>
    );
  }
  return (
    <span className="text-xs text-muted-foreground">Ready</span>
  );
}
