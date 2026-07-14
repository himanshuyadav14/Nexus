import { api } from "@/lib/api";
import {
  CreateProjectInput,
  UpdateProjectInput,
} from "@/lib/validators";
import { ApiSuccessResponse, PaginationMeta } from "@/types/api.types";
import { Project } from "@/types/project.types";

export interface ListProjectsParams {
  page?: number;
  limit?: number;
  archived?: boolean;
  q?: string;
}

export interface ListProjectsResult {
  projects: Project[];
  pagination: PaginationMeta;
}

export class ProjectService {
  static async list(
    workspaceId: string,
    params: ListProjectsParams = {}
  ): Promise<ListProjectsResult> {
    const res = await api.get<
      ApiSuccessResponse<{ projects: Project[]; pagination: PaginationMeta }>
    >(`/workspaces/${workspaceId}/projects`, {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        archived: params.archived ?? false,
        ...(params.q ? { q: params.q } : {}),
      },
    });
    return {
      projects: res.data.data.projects,
      pagination: res.data.data.pagination,
    };
  }

  static async getById(
    workspaceId: string,
    projectId: string
  ): Promise<Project> {
    const res = await api.get<ApiSuccessResponse<{ project: Project }>>(
      `/workspaces/${workspaceId}/projects/${projectId}`
    );
    return res.data.data.project;
  }

  static async create(
    workspaceId: string,
    data: CreateProjectInput
  ): Promise<Project> {
    const res = await api.post<ApiSuccessResponse<{ project: Project }>>(
      `/workspaces/${workspaceId}/projects`,
      data
    );
    return res.data.data.project;
  }

  static async update(
    workspaceId: string,
    projectId: string,
    data: UpdateProjectInput
  ): Promise<Project> {
    const res = await api.patch<ApiSuccessResponse<{ project: Project }>>(
      `/workspaces/${workspaceId}/projects/${projectId}`,
      data
    );
    return res.data.data.project;
  }

  static async delete(
    workspaceId: string,
    projectId: string
  ): Promise<void> {
    await api.delete(`/workspaces/${workspaceId}/projects/${projectId}`);
  }

  static async toggleArchive(
    workspaceId: string,
    projectId: string
  ): Promise<Project> {
    const res = await api.patch<ApiSuccessResponse<{ project: Project }>>(
      `/workspaces/${workspaceId}/projects/${projectId}/archive`
    );
    return res.data.data.project;
  }

  static async toggleStar(
    workspaceId: string,
    projectId: string
  ): Promise<{ project: Project; isStarred: boolean }> {
    const res = await api.patch<
      ApiSuccessResponse<{ project: Project; isStarred: boolean }>
    >(`/workspaces/${workspaceId}/projects/${projectId}/star`);
    return res.data.data;
  }
}

export default ProjectService;
