import { api } from "@/lib/api";
import { ApiSuccessResponse } from "@/types/api.types";
import { Project } from "@/types/project.types";
import { Task } from "@/types/task.types";

export interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
}

export interface TasksByProjectItem {
  projectId: string;
  projectName: string;
  color: string;
  count: number;
}

export interface TasksByStatusItem {
  status: string;
  count: number;
}

export interface CompletionTrendItem {
  date: string;
  count: number;
}

export interface DashboardData {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  recentProjects: Project[];
  upcomingDeadlines: Task[];
  overdueTasksList: Task[];
  myTasks: Task[];
  tasksByProject: TasksByProjectItem[];
  tasksByStatus: TasksByStatusItem[];
  completionTrend: CompletionTrendItem[];
  /** Convenience getter shape for stats cards */
  stats: DashboardStats;
}

export class DashboardService {
  static async getWorkspaceDashboard(
    workspaceId: string
  ): Promise<DashboardData> {
    const res = await api.get<
      ApiSuccessResponse<{
        totalTasks: number;
        completedTasks: number;
        inProgressTasks: number;
        overdueTasks: number;
        recentProjects: Project[];
        upcomingDeadlines: Task[];
        overdueTasksList: Task[];
        myTasks?: Task[];
        tasksByProject?: TasksByProjectItem[];
        tasksByStatus?: TasksByStatusItem[];
        completionTrend?: CompletionTrendItem[];
      }>
    >(`/workspaces/${workspaceId}/dashboard`);

    const data = res.data.data;
    return {
      ...data,
      myTasks: data.myTasks ?? [],
      tasksByProject: data.tasksByProject ?? [],
      tasksByStatus: data.tasksByStatus ?? [],
      completionTrend: data.completionTrend ?? [],
      stats: {
        totalTasks: data.totalTasks,
        completedTasks: data.completedTasks,
        inProgressTasks: data.inProgressTasks,
        overdueTasks: data.overdueTasks,
      },
    };
  }
}

export default DashboardService;
