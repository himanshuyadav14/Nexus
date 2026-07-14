"use client";

import { useCallback, useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { useUploadFile } from "@/hooks/use-files";
import { cn, formatFileSize } from "@/lib/utils";

const MAX_BYTES = 10 * 1024 * 1024;

const ALLOWED_ACCEPT =
  ".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.txt,.md,.zip,image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,text/markdown,application/zip";

interface UploadZoneProps {
  workspaceId: string;
  projectId: string;
}

export function UploadZone({ workspaceId, projectId }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadingName, setUploadingName] = useState<string | null>(null);
  const upload = useUploadFile(workspaceId, projectId);

  const handleFiles = useCallback(
    async (list: FileList | null) => {
      if (!list?.length) return;
      const file = list[0];

      if (file.size > MAX_BYTES) {
        window.alert("File must be 10MB or smaller.");
        return;
      }

      setUploadingName(file.name);
      setProgress(0);

      try {
        await upload.mutateAsync({
          file,
          onProgress: setProgress,
        });
      } finally {
        setProgress(null);
        setUploadingName(null);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [upload]
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onClick={() => inputRef.current?.click()}
      onDragEnter={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void handleFiles(e.dataTransfer.files);
      }}
      className={cn(
        "relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center transition-colors",
        dragging
          ? "border-foreground bg-muted/60"
          : "border-muted-foreground/30 hover:border-foreground/40 hover:bg-muted/30",
        upload.isPending && "pointer-events-none opacity-80"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_ACCEPT}
        className="sr-only"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      <UploadCloud
        className={cn(
          "size-8",
          dragging ? "text-foreground" : "text-muted-foreground"
        )}
      />
      <div>
        <p className="text-sm font-medium">
          {dragging ? "Drop to upload" : "Drag & drop a file here"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          or click to browse · max {formatFileSize(MAX_BYTES)}
        </p>
      </div>

      {progress !== null && uploadingName ? (
        <div className="absolute inset-x-6 bottom-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium">{uploadingName}</span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {progress}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-foreground transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
