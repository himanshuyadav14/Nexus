"use client";

import {
  Download,
  File as FileIcon,
  FileArchive,
  FileSpreadsheet,
  FileText,
  ImageIcon,
  Trash2,
} from "lucide-react";
import { File } from "@/types/file.types";
import { useDeleteFile } from "@/hooks/use-files";
import { formatFileSize, timeAgo } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function mimeIcon(mimeType: string) {
  if (mimeType.startsWith("image/")) return ImageIcon;
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) {
    return FileSpreadsheet;
  }
  if (mimeType.includes("zip")) return FileArchive;
  if (
    mimeType.includes("pdf") ||
    mimeType.includes("word") ||
    mimeType.includes("text") ||
    mimeType.includes("markdown")
  ) {
    return FileText;
  }
  return FileIcon;
}

interface FileGalleryProps {
  workspaceId: string;
  projectId: string;
  files: File[];
  isLoading?: boolean;
}

export function FileGallery({
  workspaceId,
  projectId,
  files,
  isLoading,
}: FileGalleryProps) {
  const deleteFile = useDeleteFile(workspaceId, projectId);

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-16 text-center">
        <FileIcon className="size-8 text-muted-foreground" />
        <p className="text-sm font-medium">No files yet</p>
        <p className="text-sm text-muted-foreground">
          Drop a file above or click to upload.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {files.map((file) => {
        const Icon = mimeIcon(file.mimeType);
        const isImage = file.mimeType.startsWith("image/");

        return (
          <div
            key={file._id}
            className="group flex flex-col overflow-hidden rounded-xl border bg-background transition-colors hover:bg-muted/40"
          >
            <div className="relative flex h-28 items-center justify-center bg-muted/50">
              {isImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={file.url}
                  alt={file.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon className="size-10 text-muted-foreground" />
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium" title={file.name}>
                  {file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)} · {timeAgo(file.createdAt)}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  by {file.uploadedBy?.name ?? "Unknown"}
                </p>
              </div>

              <div className="mt-auto flex items-center gap-1">
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={file.name}
                  className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium transition-colors hover:bg-muted"
                >
                  <Download className="size-3.5" />
                  Download
                </a>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  disabled={deleteFile.isPending}
                  onClick={() => {
                    if (
                      window.confirm(
                        `Delete “${file.name}”? This cannot be undone.`
                      )
                    ) {
                      deleteFile.mutate(file._id);
                    }
                  }}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
