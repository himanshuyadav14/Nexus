import { Types } from "mongoose";
import {
  Comment,
  IComment,
  ICommentAttachment,
} from "../../models/comment.model";
import { Task } from "../../models/task.model";
import { WorkspaceMember } from "../../models/workspaceMember.model";
import { User } from "../../models/user.model";
import { ApiError } from "../../utils/ApiError";
import { emitToRoom } from "../../config/socket.config";
import {
  NotificationService,
  NOTIFICATION_TYPE,
} from "../notification/notification.service";
import { NOTIFICATION_ENTITY_TYPE } from "../../models/notification.model";

const POPULATE_USER = {
  path: "userId",
  select: "name email avatarUrl",
};

const POPULATE_MENTIONS = {
  path: "mentions",
  select: "name email avatarUrl",
};

export interface AddCommentInput {
  content?: string;
  mentionIds?: string[];
  mentionEveryone?: boolean;
  attachments?: ICommentAttachment[];
}

export class CommentService {
  private static async getTaskInProject(
    workspaceId: string,
    projectId: string,
    taskId: string
  ) {
    const task = await Task.findOne({
      _id: new Types.ObjectId(taskId),
      workspaceId: new Types.ObjectId(workspaceId),
      projectId: new Types.ObjectId(projectId),
    });

    if (!task) {
      throw ApiError.notFound("Task not found");
    }

    return task;
  }

  static async add(
    workspaceId: string,
    projectId: string,
    taskId: string,
    userId: string,
    input: AddCommentInput
  ): Promise<IComment> {
    const trimmed = (input.content || "").trim();
    const attachments = (input.attachments || []).filter((a) => a?.url);
    const mentionEveryone = Boolean(input.mentionEveryone);

    if (!trimmed && attachments.length === 0) {
      throw ApiError.badRequest(
        "Comment requires text content or at least one attachment"
      );
    }

    if (trimmed.length > 2000) {
      throw ApiError.badRequest("Comment cannot exceed 2000 characters");
    }

    const task = await this.getTaskInProject(workspaceId, projectId, taskId);

    const members = await WorkspaceMember.find({
      workspaceId: new Types.ObjectId(workspaceId),
    }).select("userId");
    const memberIdSet = new Set(members.map((m) => m.userId.toString()));

    let mentionIds = (input.mentionIds || []).filter((id) =>
      Types.ObjectId.isValid(id)
    );

    if (mentionEveryone) {
      mentionIds = members
        .map((m) => m.userId.toString())
        .filter((id) => id !== userId);
    } else {
      mentionIds = mentionIds.filter(
        (id) => id !== userId && memberIdSet.has(id)
      );
    }

    // Unique
    mentionIds = [...new Set(mentionIds)];

    const comment = await Comment.create({
      taskId: new Types.ObjectId(taskId),
      userId: new Types.ObjectId(userId),
      content: trimmed,
      mentions: mentionIds.map((id) => new Types.ObjectId(id)),
      mentionEveryone,
      attachments: attachments.map((a) => ({
        url: a.url,
        publicId: a.publicId,
        name: a.name,
        mimeType: a.mimeType,
      })),
    });

    const populated = await Comment.findById(comment._id)
      .populate(POPULATE_USER)
      .populate(POPULATE_MENTIONS);

    if (!populated) {
      throw ApiError.internal("Failed to load comment");
    }

    if (mentionIds.length > 0) {
      const actor = await User.findById(userId).select("name");
      const actorName = actor?.name || "Someone";
      const message = mentionEveryone
        ? `${actorName} mentioned everyone on "${task.title}"`
        : `${actorName} mentioned you on "${task.title}"`;

      await Promise.all(
        mentionIds.map((recipientId) =>
          NotificationService.create({
            recipientId,
            workspaceId,
            type: NOTIFICATION_TYPE.COMMENT_MENTIONED,
            message,
            entityId: taskId,
            entityType: NOTIFICATION_ENTITY_TYPE.TASK,
          })
        )
      );
    }

    emitToRoom(`project:${projectId}`, "comment-added", {
      projectId,
      taskId,
      comment: populated,
    });

    return populated;
  }

  static async list(
    workspaceId: string,
    projectId: string,
    taskId: string
  ): Promise<IComment[]> {
    await this.getTaskInProject(workspaceId, projectId, taskId);

    return Comment.find({ taskId: new Types.ObjectId(taskId) })
      .populate(POPULATE_USER)
      .populate(POPULATE_MENTIONS)
      .sort({ createdAt: 1 });
  }

  static async delete(
    workspaceId: string,
    projectId: string,
    taskId: string,
    commentId: string,
    userId: string
  ): Promise<void> {
    await this.getTaskInProject(workspaceId, projectId, taskId);

    const comment = await Comment.findOne({
      _id: new Types.ObjectId(commentId),
      taskId: new Types.ObjectId(taskId),
    });

    if (!comment) {
      throw ApiError.notFound("Comment not found");
    }

    if (comment.userId.toString() !== userId) {
      throw ApiError.forbidden("You can only delete your own comments");
    }

    await comment.deleteOne();
  }
}

export default CommentService;
