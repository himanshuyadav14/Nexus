"use client";

import Link from "next/link";
import { Project } from "@/types/project.types";
import { formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface RecentProjectsProps {
  workspaceSlug: string;
  projects?: Project[];
  isLoading?: boolean;
}

export function RecentProjects({
  workspaceSlug,
  projects = [],
  isLoading,
}: RecentProjectsProps) {
  return (
    <section className="rounded-xl border p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">
          Recent projects
        </h2>
        <Link
          href={`/workspace/${workspaceSlug}/projects`}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          View all
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No projects yet
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project._id}
              href={`/workspace/${workspaceSlug}/projects/${project._id}/tasks`}
              className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/40"
            >
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-lg text-lg"
                style={{ backgroundColor: `${project.color || "#111111"}22` }}
              >
                {project.emoji || "📁"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{project.name}</p>
                <p className="text-xs text-muted-foreground">
                  Updated {formatDate(project.updatedAt)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentProjects;
