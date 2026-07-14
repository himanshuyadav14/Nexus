import { Request, Response } from "express";
import { Types } from "mongoose";
import { Project } from "../../models/project.model";
import { Task } from "../../models/task.model";
import { Doc } from "../../models/document.model";
import { WorkspaceMember } from "../../models/workspaceMember.model";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

const RESULT_LIMIT = 8;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export class SearchController {
  /**
   * GET /api/search?q=&workspaceId=
   * Case-insensitive $regex search across projects (name), tasks (title), documents (title).
   */
  static search = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const workspaceId =
      typeof req.query.workspaceId === "string"
        ? req.query.workspaceId.trim()
        : "";

    if (!workspaceId || !Types.ObjectId.isValid(workspaceId)) {
      throw ApiError.badRequest("workspaceId is required");
    }

    const membership = await WorkspaceMember.findOne({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: req.user._id,
    });

    if (!membership) {
      throw ApiError.forbidden("You are not a member of this workspace");
    }

    const workspaceFilter = { workspaceId: new Types.ObjectId(workspaceId) };

    if (!q) {
      const [projects, tasks] = await Promise.all([
        Project.find({
          ...workspaceFilter,
          isArchived: false,
        })
          .select("name emoji color workspaceId")
          .sort({ updatedAt: -1 })
          .limit(RESULT_LIMIT)
          .lean(),
        Task.find({
          ...workspaceFilter,
        })
          .select("title projectId status workspaceId")
          .sort({ updatedAt: -1 })
          .limit(RESULT_LIMIT)
          .lean(),
      ]);

      ApiResponse.success(res, 200, "Search results", {
        projects,
        tasks,
        documents: [],
      });
      return;
    }

    const regex = new RegExp(escapeRegex(q), "i");

    const [projects, tasks, documents] = await Promise.all([
      Project.find({
        ...workspaceFilter,
        isArchived: false,
        name: { $regex: regex },
      })
        .select("name emoji color workspaceId")
        .sort({ updatedAt: -1 })
        .limit(RESULT_LIMIT)
        .lean(),
      Task.find({
        ...workspaceFilter,
        title: { $regex: regex },
      })
        .select("title projectId status workspaceId")
        .sort({ updatedAt: -1 })
        .limit(RESULT_LIMIT)
        .lean(),
      Doc.find({
        ...workspaceFilter,
        title: { $regex: regex },
      })
        .select("title projectId emoji workspaceId")
        .sort({ updatedAt: -1 })
        .limit(RESULT_LIMIT)
        .lean(),
    ]);

    ApiResponse.success(res, 200, "Search results", {
      projects,
      tasks,
      documents,
    });
  };
}
