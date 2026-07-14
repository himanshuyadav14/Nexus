import { Types } from "mongoose";
import { Doc, IDocument } from "../../models/document.model";
import { Project } from "../../models/project.model";
import { ApiError } from "../../utils/ApiError";
import { buildPaginationMeta } from "../../utils/ApiResponse";
import { createActivity } from "../../utils/activity.util";
import { ACTIVITY_TYPE, ENTITY_TYPE } from "../../constants/activityTypes";

const EMPTY_CONTENT = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

async function assertProjectInWorkspace(
  workspaceId: string,
  projectId: string
): Promise<void> {
  const project = await Project.findOne({
    _id: new Types.ObjectId(projectId),
    workspaceId: new Types.ObjectId(workspaceId),
  });
  if (!project) {
    throw ApiError.notFound("Project not found");
  }
}

export class DocumentService {
  static async create(
    workspaceId: string,
    projectId: string,
    userId: string,
    data: { title: string; emoji?: string; content?: Record<string, unknown> }
  ): Promise<IDocument> {
    await assertProjectInWorkspace(workspaceId, projectId);

    const document = await Doc.create({
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
      title: data.title,
      emoji: data.emoji || "📄",
      content:
        data.content && Object.keys(data.content).length
          ? data.content
          : EMPTY_CONTENT,
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
    });

    await createActivity({
      workspaceId,
      projectId,
      actorId: userId,
      type: ACTIVITY_TYPE.DOC_CREATED,
      entityId: document._id.toString(),
      entityType: ENTITY_TYPE.DOCUMENT,
      metadata: { title: document.title, name: document.title },
    });

    return document;
  }

  static async list(
    workspaceId: string,
    projectId: string,
    query: { page?: number; limit?: number } = {}
  ): Promise<{ documents: IDocument[]; pagination: PaginationMeta }> {
    await assertProjectInWorkspace(workspaceId, projectId);

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = {
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    };

    const [documents, total] = await Promise.all([
      Doc.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit),
      Doc.countDocuments(filter),
    ]);

    return {
      documents,
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  static async getById(
    workspaceId: string,
    projectId: string,
    id: string
  ): Promise<IDocument> {
    const document = await Doc.findOne({
      _id: new Types.ObjectId(id),
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    });

    if (!document) {
      throw ApiError.notFound("Document not found");
    }

    return document;
  }

  static async update(
    workspaceId: string,
    projectId: string,
    id: string,
    userId: string,
    data: {
      title?: string;
      emoji?: string;
      content?: Record<string, unknown>;
    }
  ): Promise<IDocument> {
    const document = await this.getById(workspaceId, projectId, id);

    if (data.title !== undefined) document.title = data.title;
    if (data.emoji !== undefined) document.emoji = data.emoji;
    if (data.content !== undefined) document.content = data.content;
    document.updatedBy = new Types.ObjectId(userId);
    await document.save();

    // Avoid noisy activity spam on content auto-save
    if (data.title !== undefined || data.emoji !== undefined) {
      await createActivity({
        workspaceId,
        projectId,
        actorId: userId,
        type: ACTIVITY_TYPE.DOC_UPDATED,
        entityId: document._id.toString(),
        entityType: ENTITY_TYPE.DOCUMENT,
        metadata: { title: document.title, name: document.title },
      });
    }

    return document;
  }

  static async delete(
    workspaceId: string,
    projectId: string,
    id: string,
    userId: string
  ): Promise<void> {
    const document = await this.getById(workspaceId, projectId, id);
    const title = document.title;
    await document.deleteOne();

    await createActivity({
      workspaceId,
      projectId,
      actorId: userId,
      type: ACTIVITY_TYPE.DOC_DELETED,
      entityId: id,
      entityType: ENTITY_TYPE.DOCUMENT,
      metadata: { title, name: title },
    });
  }
}
