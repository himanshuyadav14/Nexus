"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft, Settings } from "lucide-react";
import { useWorkspace } from "@/hooks/use-workspace";
import { useProject } from "@/hooks/use-projects";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useSocket } from "@/providers/socket-provider";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const TABS = [
  { label: "Tasks", segment: "tasks" },
  { label: "Documents", segment: "documents" },
  { label: "Files", segment: "files" },
] as const;

export default function ProjectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const pathname = usePathname();
  const workspaceSlug = params.workspaceSlug as string;
  const projectId = params.projectId as string;

  const { data: workspace } = useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;
  const { data: project, isLoading } = useProject(workspaceId, projectId);
  const { setProject } = useWorkspaceStore();
  const socket = useSocket();

  useEffect(() => {
    if (project) setProject(project);
    return () => setProject(null);
  }, [project, setProject]);

  // Join / leave project realtime room (kanban sync)
  useEffect(() => {
    if (!socket || !projectId) return;
    socket.emit("join-project", projectId);
    return () => {
      socket.emit("leave-project", projectId);
    };
  }, [socket, projectId]);

  const base = `/workspace/${workspaceSlug}/projects/${projectId}`;
  const projectsHref = `/workspace/${workspaceSlug}/projects`;
  const isSettings = pathname.endsWith("/settings");

  if (isLoading || !project) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-9 w-80" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="border-b px-6 pt-4">
        <Link
          href={projectsHref}
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to projects
        </Link>

        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-lg text-xl"
              style={{ backgroundColor: `${project.color}22` }}
            >
              {project.emoji}
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold tracking-tight">
                {project.name}
              </h1>
              {project.description ? (
                <p className="truncate text-sm text-muted-foreground">
                  {project.description}
                </p>
              ) : null}
            </div>
          </div>

          <Link
            href={`${base}/settings`}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors",
              isSettings
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Settings className="size-4" />
            Settings
          </Link>
        </div>

        <nav className="flex gap-1">
          {TABS.map((tab) => {
            const href = `${base}/${tab.segment}`;
            const active = pathname.includes(`/${tab.segment}`);
            return (
              <Link
                key={tab.segment}
                href={href}
                className={cn(
                  "-mb-px border-b-2 px-3 py-2 text-sm transition-colors",
                  active
                    ? "border-foreground font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex-1">{children}</div>
    </div>
  );
}
