import { Types } from "mongoose";
import { Workspace, IWorkspace } from "../../models/workspace.model";
import { WorkspaceMember } from "../../models/workspaceMember.model";
import { Project } from "../../models/project.model";
import { Task } from "../../models/task.model";
import { ApiError } from "../../utils/ApiError";
import { ROLES } from "../../constants/roles";
import { TASK_STATUS } from "../../constants/task";
import { slugify, uniqueSlug } from "../../utils/slug.util";
import { cloudinary } from "../../config/cloudinary.config";
import { env } from "../../config/env.config";
import { createActivity } from "../../utils/activity.util";
import { ACTIVITY_TYPE, ENTITY_TYPE } from "../../constants/activityTypes";

interface CreateWorkspaceInput {
  name: string;
  description?: string;
}

interface UpdateWorkspaceInput {
  name?: string;
  description?: string;
}

const POPULATE_ASSIGNEE = { path: "assigneeId", select: "name email avatarUrl" };

export class WorkspaceService {
  /**
   * Create a workspace and assign the creator as OWNER.
   */
  static async create(
    userId: string,
    data: CreateWorkspaceInput
  ): Promise<IWorkspace> {
    let slug = slugify(data.name);
    if (!slug) {
      slug = uniqueSlug("workspace");
    }

    const existing = await Workspace.findOne({ slug });
    if (existing) {
      slug = uniqueSlug(slug);
    }

    const workspace = await Workspace.create({
      name: data.name,
      slug,
      description: data.description || "",
      owner: new Types.ObjectId(userId),
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
    });

    const membership = await WorkspaceMember.create({
      workspaceId: workspace._id,
      userId: new Types.ObjectId(userId),
      role: ROLES.OWNER,
      joinedAt: new Date(),
    });

    await createActivity({
      workspaceId: workspace._id.toString(),
      actorId: userId,
      type: ACTIVITY_TYPE.MEMBER_JOINED,
      entityId: membership._id.toString(),
      entityType: ENTITY_TYPE.MEMBER,
      metadata: { role: ROLES.OWNER, via: "workspace_create" },
    });

    return workspace;
  }

  /**
   * List all workspaces the user belongs to.
   */
  static async listForUser(userId: string): Promise<IWorkspace[]> {
    const memberships = await WorkspaceMember.find({
      userId: new Types.ObjectId(userId),
    }).select("workspaceId");

    const workspaceIds = memberships.map((m) => m.workspaceId);

    return Workspace.find({ _id: { $in: workspaceIds } }).sort({
      updatedAt: -1,
    });
  }

  /**
   * Get a single workspace by ID or slug (membership already verified by middleware).
   */
  static async getByIdOrSlug(workspaceId: string): Promise<IWorkspace> {
    const isObjectId =
      Types.ObjectId.isValid(workspaceId) &&
      String(new Types.ObjectId(workspaceId)) === workspaceId;

    const workspace = isObjectId
      ? await Workspace.findById(workspaceId)
      : await Workspace.findOne({ slug: workspaceId.toLowerCase() });

    if (!workspace) {
      throw ApiError.notFound("Workspace not found");
    }

    return workspace;
  }

  /**
   * Update workspace name/description.
   */
  static async update(
    workspaceId: string,
    userId: string,
    data: UpdateWorkspaceInput
  ): Promise<IWorkspace> {
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      throw ApiError.notFound("Workspace not found");
    }

    if (data.name !== undefined) {
      workspace.name = data.name;
      // Keep existing slug stable on rename — links remain valid
    }
    if (data.description !== undefined) {
      workspace.description = data.description;
    }
    workspace.updatedBy = new Types.ObjectId(userId);

    await workspace.save();
    return workspace;
  }

  /**
   * Upload/replace workspace logo via Cloudinary.
   */
  static async updateLogo(
    workspaceId: string,
    userId: string,
    fileBuffer: Buffer,
    mimeType: string
  ): Promise<IWorkspace> {
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      throw ApiError.notFound("Workspace not found");
    }

    if (!env.CLOUDINARY_CLOUD_NAME) {
      throw ApiError.internal("Cloudinary is not configured");
    }

    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "nexus/workspaces",
          resource_type: "image",
          format: mimeType.split("/")[1] || "png",
        },
        (error, uploadResult) => {
          if (error || !uploadResult) {
            reject(error || new Error("Upload failed"));
            return;
          }
          resolve(uploadResult as { secure_url: string });
        }
      );
      stream.end(fileBuffer);
    });

    workspace.logoUrl = result.secure_url;
    workspace.updatedBy = new Types.ObjectId(userId);
    await workspace.save();

    return workspace;
  }

  /**
   * Hard-delete workspace and related memberships/invitations (Owner only — enforced by route).
   */
  static async delete(workspaceId: string): Promise<void> {
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      throw ApiError.notFound("Workspace not found");
    }

    await WorkspaceMember.deleteMany({ workspaceId: workspace._id });
    const { Invitation } = await import("../../models/invitation.model");
    await Invitation.deleteMany({ workspaceId: workspace._id });
    await workspace.deleteOne();
  }

  /**
   * Dashboard aggregates for a workspace.
   */
  static async getDashboard(workspaceId: string, userId?: string) {
    const wid = new Types.ObjectId(workspaceId);
    const now = new Date();
    const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Start of day 6 days ago (inclusive 7-day window ending today)
    const trendStart = new Date(now);
    trendStart.setHours(0, 0, 0, 0);
    trendStart.setDate(trendStart.getDate() - 6);

    const myTasksQuery =
      userId && Types.ObjectId.isValid(userId)
        ? Task.find({
            workspaceId: wid,
            assigneeId: new Types.ObjectId(userId),
            status: { $ne: TASK_STATUS.DONE },
          })
            .sort({ dueDate: 1, createdAt: -1 })
            .limit(5)
            .populate(POPULATE_ASSIGNEE)
        : Promise.resolve([]);

    const [
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      recentProjects,
      upcomingDeadlines,
      overdueTasksList,
      myTasks,
      tasksByProjectRaw,
      tasksByStatusRaw,
      completionTrendRaw,
    ] = await Promise.all([
      Task.countDocuments({ workspaceId: wid }),
      Task.countDocuments({ workspaceId: wid, status: TASK_STATUS.DONE }),
      Task.countDocuments({
        workspaceId: wid,
        status: TASK_STATUS.IN_PROGRESS,
      }),
      Task.countDocuments({
        workspaceId: wid,
        status: { $ne: TASK_STATUS.DONE },
        dueDate: { $lt: now, $ne: null },
      }),
      Project.find({ workspaceId: wid, isArchived: false })
        .sort({ updatedAt: -1 })
        .limit(4),
      Task.find({
        workspaceId: wid,
        status: { $ne: TASK_STATUS.DONE },
        dueDate: { $gte: now, $lte: inSevenDays },
      })
        .sort({ dueDate: 1 })
        .limit(5)
        .populate(POPULATE_ASSIGNEE),
      Task.find({
        workspaceId: wid,
        status: { $ne: TASK_STATUS.DONE },
        dueDate: { $lt: now, $ne: null },
      })
        .sort({ dueDate: 1 })
        .limit(5)
        .populate(POPULATE_ASSIGNEE),
      myTasksQuery,
      Task.aggregate<{
        _id: Types.ObjectId;
        count: number;
        projectName: string;
        projectColor: string;
      }>([
        { $match: { workspaceId: wid } },
        {
          $group: {
            _id: "$projectId",
            count: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: "projects",
            localField: "_id",
            foreignField: "_id",
            as: "project",
          },
        },
        { $unwind: { path: "$project", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            count: 1,
            projectName: { $ifNull: ["$project.name", "Unknown"] },
            projectColor: { $ifNull: ["$project.color", "#71717a"] },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Task.aggregate<{ _id: string; count: number }>([
        { $match: { workspaceId: wid } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
      Task.aggregate<{ _id: string; count: number }>([
        {
          $match: {
            workspaceId: wid,
            status: TASK_STATUS.DONE,
            updatedAt: { $gte: trendStart },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const statusCountMap = new Map(
      tasksByStatusRaw.map((row) => [row._id, row.count])
    );
    const tasksByStatus = Object.values(TASK_STATUS).map((status) => ({
      status,
      count: statusCountMap.get(status) ?? 0,
    }));

    const tasksByProject = tasksByProjectRaw.map((row) => ({
      projectId: row._id.toString(),
      projectName: row.projectName,
      color: row.projectColor,
      count: row.count,
    }));

    const trendMap = new Map(
      completionTrendRaw.map((row) => [row._id, row.count])
    );
    const completionTrend: { date: string; count: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(trendStart);
      day.setDate(trendStart.getDate() + i);
      const key = day.toISOString().slice(0, 10);
      completionTrend.push({ date: key, count: trendMap.get(key) ?? 0 });
    }

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      recentProjects,
      upcomingDeadlines,
      overdueTasksList,
      myTasks,
      tasksByProject,
      tasksByStatus,
      completionTrend,
    };
  }
}
