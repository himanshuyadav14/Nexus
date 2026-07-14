"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FileText, Plus, Trash2 } from "lucide-react";
import { useWorkspace } from "@/hooks/use-workspace";
import {
  useCreateDocument,
  useDeleteDocument,
  useDocuments,
} from "@/hooks/use-documents";
import { useUIStore } from "@/store/ui.store";
import { formatDate } from "@/lib/utils";
import { PAGINATION_LIMIT } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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

const EMOJI_OPTIONS = ["📄", "📝", "📋", "📘", "📗", "📕", "💡", "🧠", "🧭", "✨"];

export default function ProjectDocumentsPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const projectId = params.projectId as string;

  const { data: workspace } = useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;

  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("📄");

  const { activeModal, closeModal } = useUIStore();
  const { data, isLoading } = useDocuments(workspaceId, projectId, {
    page,
    limit: PAGINATION_LIMIT,
  });
  const createDocument = useCreateDocument(
    workspaceId || "",
    projectId,
    workspaceSlug
  );
  const deleteDocument = useDeleteDocument(workspaceId || "", projectId);

  useEffect(() => {
    if (activeModal.type === "createDocument") {
      setCreateOpen(true);
      closeModal();
    }
  }, [activeModal, closeModal]);

  const documents = data?.documents ?? [];
  const pagination = data?.pagination;

  const onCreate = () => {
    if (!workspaceId || !title.trim()) return;
    createDocument.mutate(
      { title: title.trim(), emoji },
      {
        onSuccess: () => {
          setTitle("");
          setEmoji("📄");
          setCreateOpen(false);
        },
      }
    );
  };

  if (!workspaceId) {
    return (
      <div className="p-6 text-sm text-muted-foreground">Loading workspace…</div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Documents</h2>
          <p className="text-sm text-muted-foreground">
            Notes and specs for this project.
          </p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="size-4" />
            New Document
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>New document</DialogTitle>
              <DialogDescription>
                Create a blank document in this project.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="doc-title">Title</Label>
                <Input
                  id="doc-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Untitled"
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <Label>Emoji</Label>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_OPTIONS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setEmoji(e)}
                      className={`flex size-9 items-center justify-center rounded-lg border text-lg transition-colors ${
                        emoji === e
                          ? "border-foreground bg-muted"
                          : "hover:bg-muted/60"
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>
                Cancel
              </DialogClose>
              <Button
                type="button"
                disabled={!title.trim() || createDocument.isPending}
                onClick={onCreate}
              >
                {createDocument.isPending ? "Creating…" : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-16 text-center">
          <FileText className="size-8 text-muted-foreground" />
          <p className="text-sm font-medium">No documents yet</p>
          <p className="text-sm text-muted-foreground">
            Create your first document to start writing.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <div
              key={doc._id}
              className="group relative flex flex-col rounded-xl border bg-background p-4 transition-colors hover:bg-muted/40"
            >
              <Link
                href={`/workspace/${workspaceSlug}/projects/${projectId}/documents/${doc._id}`}
                className="min-w-0 flex-1"
              >
                <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-muted text-xl">
                  {doc.emoji || "📄"}
                </div>
                <p className="truncate font-medium" title={doc.title}>
                  {doc.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Updated {formatDate(doc.updatedAt)}
                </p>
              </Link>

              <div className="absolute top-3 right-3 opacity-0 transition-opacity group-hover:opacity-100">
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:bg-destructive/10"
                      />
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete document?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This permanently deletes &quot;{doc.title}&quot;.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        onClick={() => deleteDocument.mutate(doc._id)}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between gap-2 pt-2">
          <p className="text-xs text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
