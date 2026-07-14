"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FolderKanban,
  Plus,
  Search,
  SquareCheckBig,
} from "lucide-react";
import { useWorkspace } from "@/hooks/use-workspace";
import { useDashboard } from "@/hooks/use-notifications";
import { useWorkspaceActivity } from "@/hooks/use-activity";
import { useUIStore } from "@/store/ui.store";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { RecentProjects } from "@/components/dashboard/recent-projects";
import { MyTasksWidget } from "@/components/dashboard/my-tasks-widget";
import { UpcomingDeadlinesWidget } from "@/components/dashboard/upcoming-deadlines-widget";
import { OverdueTasksWidget } from "@/components/dashboard/overdue-tasks-widget";
import { ActivityWidget } from "@/components/dashboard/activity-widget";
import { CreateProjectDialog } from "@/components/project/create-project-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function WorkspaceDashboardPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const { data: workspace, isLoading: wsLoading } =
    useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;

  const { data: dashboard, isLoading } = useDashboard(workspaceId);
  const { data: activities = [], isLoading: activityLoading } =
    useWorkspaceActivity(workspaceId, 10);

  const openModal = useUIStore((s) => s.openModal);
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);

  if (wsLoading || !workspaceId) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <div className="hidden">
        <CreateProjectDialog workspaceId={workspaceId} />
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {workspace?.name || "Dashboard"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Overview of work across this workspace.
        </p>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/20 p-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => openModal("createProject")}
        >
          <Plus className="size-3.5" />
          Create project
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          render={<Link href={`/workspace/${workspaceSlug}/projects`} />}
        >
          <SquareCheckBig className="size-3.5" />
          Create task
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setCommandPaletteOpen(true)}
        >
          <Search className="size-3.5" />
          Command palette
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          render={<Link href={`/workspace/${workspaceSlug}/projects`} />}
        >
          <FolderKanban className="size-3.5" />
          All projects
        </Button>
      </div>

      <StatsCards stats={dashboard?.stats} isLoading={isLoading} />

      <DashboardCharts
        tasksByStatus={dashboard?.tasksByStatus}
        tasksByProject={dashboard?.tasksByProject}
        completionTrend={dashboard?.completionTrend}
        isLoading={isLoading}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentProjects
          workspaceSlug={workspaceSlug}
          projects={dashboard?.recentProjects}
          isLoading={isLoading}
        />
        <MyTasksWidget
          workspaceSlug={workspaceSlug}
          tasks={dashboard?.myTasks}
          isLoading={isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <UpcomingDeadlinesWidget
          workspaceSlug={workspaceSlug}
          tasks={dashboard?.upcomingDeadlines}
          isLoading={isLoading}
        />
        <OverdueTasksWidget
          workspaceSlug={workspaceSlug}
          tasks={dashboard?.overdueTasksList}
          isLoading={isLoading}
        />
        <section className="rounded-xl border p-4">
          <h2 className="mb-3 text-sm font-semibold tracking-tight">
            Recent activity
          </h2>
          <ActivityWidget
            activities={activities}
            isLoading={activityLoading}
            emptyMessage="No recent activity"
          />
        </section>
      </div>
    </div>
  );
}
