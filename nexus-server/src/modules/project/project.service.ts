import { Types } from "mongoose";
import { Project, IProject } from "../../models/project.model";
import { WorkspaceMember } from "../../models/workspaceMember.model";
import { ApiError } from "../../utils/ApiError";
import {
  buildPaginationMeta,
} from "../../utils/ApiResponse";
import { createActivity } from "../../utils/activity.util";
import { ACTIVITY_TYPE, ENTITY_TYPE } from "../../constants/activityTypes";

interface CreateProjectInput {
  name: string;
  description?: string;
  emoji?: string;
  color?: string;
}

interface UpdateProjectInput {
  name?: string;
  description?: string;
  emoji?: string;
  color?: string;
}

interface ListProjectsQuery {
  page?: number;
  limit?: number;
  archived?: boolean;
  q?: string;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

type ProjectWithStar = IProject & { isStarred?: boolean };

export class ProjectService {
  static async create(
    workspaceId: string,
    userId: string,
    data: CreateProjectInput
  ): Promise<IProject> {
    const project = await Project.create({
      workspaceId: new Types.ObjectId(workspaceId),
      name: data.name,
      description: data.description || "",
      emoji: data.emoji || "📁",
      color: data.color || "#111111",
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
      isArchived: false,
    });

    await createActivity({
      workspaceId,
      projectId: project._id.toString(),
      actorId: userId,
      type: ACTIVITY_TYPE.PROJECT_CREATED,
      entityId: project._id.toString(),
      entityType: ENTITY_TYPE.PROJECT,
      metadata: { name: project.name },
    });

    return project;
  }

  static async list(
    workspaceId: string,
    userId: string,
    query: ListProjectsQuery
  ): Promise<{ projects: ProjectWithStar[]; pagination: PaginationMeta }> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
    const archived = query.archived === true;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {
      workspaceId: new Types.ObjectId(workspaceId),
      isArchived: archived,
    };

    if (query.q?.trim()) {
      filter.name = { $regex: query.q.trim(), $options: "i" };
    }

    const membership = await WorkspaceMember.findOne({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: new Types.ObjectId(userId),
    }).select("starredProjects");

    const starredIds = (membership?.starredProjects || []).map((id) =>
      id.toString()
    );
    const starredSet = new Set(starredIds);

    const [projects, total] = await Promise.all([
      Project.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit),
      Project.countDocuments(filter),
    ]);

    // Annotate isStarred and pin starred items to the front of this page
    const withStar: ProjectWithStar[] = projects.map((p) => {
      const obj = p.toObject() as ProjectWithStar;
      obj.isStarred = starredSet.has((p._id as Types.ObjectId).toString());
      return obj;
    });

    withStar.sort((a, b) => {
      if (a.isStarred === b.isStarred) return 0;
      return a.isStarred ? -1 : 1;
    });

    return {
      projects: withStar,
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  static async getById(
    workspaceId: string,
    projectId: string,
    userId: string
  ): Promise<ProjectWithStar> {
    const project = await Project.findOne({
      _id: new Types.ObjectId(projectId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    const membership = await WorkspaceMember.findOne({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: new Types.ObjectId(userId),
    }).select("starredProjects");

    const isStarred = (membership?.starredProjects || []).some(
      (id) => id.toString() === projectId
    );

    const obj = project.toObject() as ProjectWithStar;
    obj.isStarred = isStarred;
    return obj;
  }

  static async update(
    workspaceId: string,
    projectId: string,
    userId: string,
    data: UpdateProjectInput
  ): Promise<IProject> {
    const project = await Project.findOne({
      _id: new Types.ObjectId(projectId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    if (data.name !== undefined) project.name = data.name;
    if (data.description !== undefined) project.description = data.description;
    if (data.emoji !== undefined) project.emoji = data.emoji;
    if (data.color !== undefined) project.color = data.color;
    project.updatedBy = new Types.ObjectId(userId);

    await project.save();
    return project;
  }

  static async delete(workspaceId: string, projectId: string): Promise<void> {
    const project = await Project.findOne({
      _id: new Types.ObjectId(projectId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    await project.deleteOne();

    // Clean starred refs across members of this workspace
    await WorkspaceMember.updateMany(
      { workspaceId: new Types.ObjectId(workspaceId) },
      { $pull: { starredProjects: new Types.ObjectId(projectId) } }
    );
  }

  /**
   * Toggle isArchived soft-delete flag.
   */
  static async toggleArchive(
    workspaceId: string,
    projectId: string,
    userId: string
  ): Promise<IProject> {
    const project = await Project.findOne({
      _id: new Types.ObjectId(projectId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    project.isArchived = !project.isArchived;
    project.updatedBy = new Types.ObjectId(userId);
    await project.save();

    await createActivity({
      workspaceId,
      projectId,
      actorId: userId,
      type: project.isArchived
        ? ACTIVITY_TYPE.PROJECT_ARCHIVED
        : ACTIVITY_TYPE.PROJECT_UPDATED,
      entityId: projectId,
      entityType: ENTITY_TYPE.PROJECT,
      metadata: {
        name: project.name,
        isArchived: project.isArchived,
      },
    });

    return project;
  }

  /**
   * Toggle project in the member's starredProjects array.
   */
  static async toggleStar(
    workspaceId: string,
    projectId: string,
    userId: string
  ): Promise<{ project: ProjectWithStar; isStarred: boolean }> {
    const project = await Project.findOne({
      _id: new Types.ObjectId(projectId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    const membership = await WorkspaceMember.findOne({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: new Types.ObjectId(userId),
    });

    if (!membership) {
      throw ApiError.forbidden("You are not a member of this workspace");
    }

    const projectObjectId = new Types.ObjectId(projectId);
    const alreadyStarred = membership.starredProjects.some(
      (id) => id.toString() === projectId
    );

    if (alreadyStarred) {
      membership.starredProjects = membership.starredProjects.filter(
        (id) => id.toString() !== projectId
      );
    } else {
      membership.starredProjects.push(projectObjectId);
    }

    await membership.save();

    const isStarred = !alreadyStarred;

    await createActivity({
      workspaceId,
      projectId,
      actorId: userId,
      type: ACTIVITY_TYPE.PROJECT_UPDATED,
      entityId: projectId,
      entityType: ENTITY_TYPE.PROJECT,
      metadata: {
        name: project.name,
        starred: isStarred,
      },
    });

    const obj = project.toObject() as ProjectWithStar;
    obj.isStarred = isStarred;

    return { project: obj, isStarred };
  }
}
