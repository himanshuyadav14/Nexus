"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FolderOpen, Search } from "lucide-react";
import { useWorkspace } from "@/hooks/use-workspace";
import {
  useProjects,
  useToggleStarProject,
  useToggleArchiveProject,
} from "@/hooks/use-projects";
import { useWorkspaceStore } from "@/store/workspace.store";
import { PAGINATION_LIMIT } from "@/lib/constants";
import { CreateProjectDialog } from "@/components/project/create-project-dialog";
import { ProjectCard } from "@/components/project/project-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";

export default function ProjectsPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const { data: workspace, isLoading: wsLoading } = useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;
  const { myRole } = useWorkspaceStore();
  const canArchive = myRole === "OWNER" || myRole === "ADMIN";

  const [page, setPage] = useState(1);
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading, isFetching } = useProjects(workspaceId, {
    page,
    limit: PAGINATION_LIMIT,
    archived: showArchived,
    q: debouncedSearch || undefined,
  });

  const toggleStar = useToggleStarProject(workspaceId || "");
  const toggleArchive = useToggleArchiveProject(workspaceId || "");

  const projects = data?.projects ?? [];
  const pagination = data?.pagination;

  if (wsLoading || !workspace) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Organize work in {workspace.name}
          </p>
        </div>
        {workspaceId && <CreateProjectDialog workspaceId={workspaceId} />}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="pl-8"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label
            htmlFor="archived-toggle"
            className="cursor-pointer text-sm text-muted-foreground"
          >
            Show archived
          </Label>
          <input
            id="archived-toggle"
            type="checkbox"
            checked={showArchived}
            onChange={(e) => {
              setShowArchived(e.target.checked);
              setPage(1);
            }}
            className="size-4 accent-primary"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <FolderOpen className="size-10 text-muted-foreground/50" />
          <div>
            <p className="font-medium">
              {showArchived ? "No archived projects" : "No projects yet"}
            </p>
            <p className="text-sm text-muted-foreground">
              {debouncedSearch
                ? "Try a different search term"
                : "Create your first project to get started"}
            </p>
          </div>
          {!showArchived && workspaceId && (
            <CreateProjectDialog workspaceId={workspaceId} />
          )}
        </div>
      ) : (
        <>
          <div
            className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${
              isFetching ? "opacity-70" : ""
            }`}
          >
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                workspaceSlug={workspaceSlug}
                canArchive={canArchive}
                onToggleStar={(id) => toggleStar.mutate(id)}
                onToggleArchive={(id) => toggleArchive.mutate(id)}
                isStarPending={toggleStar.isPending}
                isArchivePending={toggleArchive.isPending}
              />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ·{" "}
                {pagination.total} projects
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
          )}
        </>
      )}
    </div>
  );
}
