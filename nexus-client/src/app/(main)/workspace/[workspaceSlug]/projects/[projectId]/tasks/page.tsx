"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";
import { useWorkspace } from "@/hooks/use-workspace";
import { useMembers } from "@/hooks/use-members";
import { useTasks } from "@/hooks/use-tasks";
import { PAGINATION_LIMIT } from "@/lib/constants";
import { Task } from "@/types/task.types";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateTaskDialog } from "@/components/task/create-task-dialog";
import { TaskFilters, TaskFiltersState } from "@/components/task/task-filters";
import { KanbanBoard } from "@/components/task/kanban-board";
import { TaskList } from "@/components/task/task-list";
import { TaskDetailPanel } from "@/components/task/task-detail-panel";

type ViewMode = "kanban" | "list";

export default function ProjectTasksPage() {
  const params = useParams();
  const workspaceSlug = params.workspaceSlug as string;
  const projectId = params.projectId as string;

  const { data: workspace } = useWorkspace(workspaceSlug);
  const workspaceId = workspace?._id;
  const { data: members } = useMembers(workspaceId);

  const [view, setView] = useState<ViewMode>("kanban");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<TaskFiltersState>({
    status: "",
    priority: "",
    label: "",
    assignee: "",
  });
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  const filterParams = {
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    label: filters.label || undefined,
    assignee: filters.assignee || undefined,
  };

  const boardQuery = useTasks(workspaceId, projectId, {
    board: true,
    ...filterParams,
  });

  const listQuery = useTasks(workspaceId, projectId, {
    page,
    limit: PAGINATION_LIMIT,
    ...filterParams,
  });

  const onTaskClick = (task: Task) => {
    setSelectedTask(task);
    setPanelOpen(true);
  };

  const onFiltersChange = (next: TaskFiltersState) => {
    setFilters(next);
    setPage(1);
  };

  if (!workspaceId) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Tasks</h2>
          <p className="text-sm text-muted-foreground">
            Board and list views for this project
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border p-0.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className={cn(view === "kanban" && "bg-muted")}
              onClick={() => setView("kanban")}
            >
              <LayoutGrid className="size-4" />
              Board
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className={cn(view === "list" && "bg-muted")}
              onClick={() => setView("list")}
            >
              <List className="size-4" />
              List
            </Button>
          </div>
          <CreateTaskDialog
            workspaceId={workspaceId}
            projectId={projectId}
            members={members}
          />
        </div>
      </div>

      <TaskFilters
        value={filters}
        onChange={onFiltersChange}
        members={members}
      />

      {view === "kanban" ? (
        boardQuery.isLoading ? (
          <div className="flex gap-3">
            <Skeleton className="h-64 w-72" />
            <Skeleton className="h-64 w-72" />
            <Skeleton className="h-64 w-72" />
          </div>
        ) : (
          <KanbanBoard
            workspaceId={workspaceId}
            projectId={projectId}
            tasks={boardQuery.data?.tasks ?? []}
            onTaskClick={onTaskClick}
          />
        )
      ) : (
        <TaskList
          tasks={listQuery.data?.tasks ?? []}
          pagination={listQuery.data?.pagination}
          onPageChange={setPage}
          onTaskClick={onTaskClick}
          isLoading={listQuery.isLoading}
        />
      )}

      <TaskDetailPanel
        open={panelOpen}
        onOpenChange={setPanelOpen}
        task={selectedTask}
        workspaceId={workspaceId}
        projectId={projectId}
        members={members}
      />
    </div>
  );
}
