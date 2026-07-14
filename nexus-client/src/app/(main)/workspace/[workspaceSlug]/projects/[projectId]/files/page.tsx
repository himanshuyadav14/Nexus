"use client";

import { useParams } from "next/navigation";
import { useWorkspace } from "@/hooks/use-workspace";
import { useFiles } from "@/hooks/use-files";
import { useProjectActivity } from "@/hooks/use-activity";
import { UploadZone } from "@/components/file/upload-zone";
import { FileGallery } from "@/components/file/file-gallery";
import { ActivityWidget } from "@/components/dashboard/activity-widget";
import { DASHBOARD_WIDGET_LIMIT } from "@/lib/constants";

export default function ProjectFilesPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const projectId = params.projectId as string;

  const { data: workspace } = useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;

  const { data: files = [], isLoading } = useFiles(workspaceId, projectId);
  const { data: activities = [], isLoading: activityLoading } =
    useProjectActivity(workspaceId, projectId, DASHBOARD_WIDGET_LIMIT);

  if (!workspaceId) {
    return (
      <div className="p-6 text-sm text-muted-foreground">Loading workspace…</div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-6 lg:flex-row">
      <div className="min-w-0 flex-1 space-y-6">
        <UploadZone workspaceId={workspaceId} projectId={projectId} />
        <FileGallery
          workspaceId={workspaceId}
          projectId={projectId}
          files={files}
          isLoading={isLoading}
        />
      </div>

      <aside className="w-full shrink-0 lg:w-72">
        <div className="rounded-xl border p-4">
          <h2 className="mb-3 text-sm font-semibold tracking-tight">
            Recent activity
          </h2>
          <ActivityWidget
            activities={activities}
            isLoading={activityLoading}
            emptyMessage="No project activity yet"
          />
        </div>
      </aside>
    </div>
  );
}
