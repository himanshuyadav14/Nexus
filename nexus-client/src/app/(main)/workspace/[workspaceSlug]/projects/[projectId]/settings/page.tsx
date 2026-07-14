"use client";

import { useParams } from "next/navigation";
import { useWorkspace } from "@/hooks/use-workspace";
import { useProject } from "@/hooks/use-projects";
import { ProjectSettingsForm } from "@/components/project/project-settings-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectSettingsPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const projectId = params.projectId as string;

  const { data: workspace, isLoading: wsLoading } = useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;
  const { data: project, isLoading } = useProject(workspaceId, projectId);

  if (wsLoading || isLoading || !workspaceId || !project) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">
          Project settings
        </h2>
        <p className="text-sm text-muted-foreground">
          Rename, change icon, archive, or delete this project
        </p>
      </div>

      <ProjectSettingsForm workspaceId={workspaceId} project={project} />
    </div>
  );
}
