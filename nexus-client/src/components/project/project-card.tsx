"use client";

import Link from "next/link";
import { Archive, Star } from "lucide-react";
import { Project } from "@/types/project.types";
import { cn, truncate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ProjectCardProps {
  project: Project;
  workspaceSlug: string;
  canArchive?: boolean;
  onToggleStar?: (projectId: string) => void;
  onToggleArchive?: (projectId: string) => void;
  isStarPending?: boolean;
  isArchivePending?: boolean;
}

export function ProjectCard({
  project,
  workspaceSlug,
  canArchive = false,
  onToggleStar,
  onToggleArchive,
  isStarPending,
  isArchivePending,
}: ProjectCardProps) {
  return (
    <div className="group relative flex flex-col gap-3 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/workspace/${workspaceSlug}/projects/${project._id}/tasks`}
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-lg text-xl"
            style={{ backgroundColor: `${project.color}22` }}
          >
            {project.emoji}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium leading-tight group-hover:underline">
              {project.name}
            </p>
            {project.description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {truncate(project.description, 60)}
              </p>
            ) : null}
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={isStarPending}
            onClick={() => onToggleStar?.(project._id)}
            aria-label={project.isStarred ? "Unstar project" : "Star project"}
          >
            <Star
              className={cn(
                "size-4",
                project.isStarred
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground"
              )}
            />
          </Button>

          {canArchive && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={isArchivePending}
              onClick={() => onToggleArchive?.(project._id)}
              aria-label={
                project.isArchived ? "Restore project" : "Archive project"
              }
            >
              <Archive className="size-4 text-muted-foreground" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: project.color }}
        />
        {project.isArchived && (
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Archived
          </span>
        )}
      </div>
    </div>
  );
}

export default ProjectCard;
