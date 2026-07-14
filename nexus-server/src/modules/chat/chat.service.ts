import { Types } from "mongoose";
import {
  Message,
  IMessage,
  MESSAGE_MENTION_KIND,
  MessageMentionKind,
} from "../../models/message.model";
import { WorkspaceMember } from "../../models/workspaceMember.model";
import { Project } from "../../models/project.model";
import { Task } from "../../models/task.model";
import { User } from "../../models/user.model";
import { ApiError } from "../../utils/ApiError";
import { buildPaginationMeta } from "../../utils/ApiResponse";
import {
  NotificationService,
  NOTIFICATION_TYPE,
} from "../notification/notification.service";
import { NOTIFICATION_ENTITY_TYPE } from "../../models/notification.model";

const POPULATE_SENDER = {
  path: "senderId",
  select: "name email avatarUrl",
};

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ChatMentionInput {
  kind: MessageMentionKind;
  id: string;
  label: string;
}

export class ChatService {
  static async assertMembership(
    workspaceId: string,
    userId: string
  ): Promise<void> {
    const membership = await WorkspaceMember.findOne({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: new Types.ObjectId(userId),
    });

    if (!membership) {
      throw ApiError.forbidden("You are not a member of this workspace");
    }
  }

  static async validateMentions(
    workspaceId: string,
    mentions: ChatMentionInput[] = []
  ) {
    if (!mentions.length) return [];

    const wid = new Types.ObjectId(workspaceId);
    const normalized: {
      kind: MessageMentionKind;
      id: Types.ObjectId;
      label: string;
      projectId?: Types.ObjectId;
    }[] = [];

    const seen = new Set<string>();

    for (const m of mentions) {
      if (!m?.id || !m?.kind || !m?.label?.trim()) continue;
      if (!Types.ObjectId.isValid(m.id)) {
        throw ApiError.badRequest(`Invalid mention id: ${m.id}`);
      }
      if (!Object.values(MESSAGE_MENTION_KIND).includes(m.kind)) {
        throw ApiError.badRequest(`Invalid mention kind: ${m.kind}`);
      }

      const key = `${m.kind}:${m.id}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const oid = new Types.ObjectId(m.id);
      const label = m.label.trim().slice(0, 200);
      let projectId: Types.ObjectId | undefined;

      if (m.kind === MESSAGE_MENTION_KIND.USER) {
        const member = await WorkspaceMember.findOne({
          workspaceId: wid,
          userId: oid,
        });
        if (!member) {
          throw ApiError.badRequest("Mentioned user is not a workspace member");
        }
      } else if (m.kind === MESSAGE_MENTION_KIND.PROJECT) {
        const project = await Project.findOne({
          _id: oid,
          workspaceId: wid,
          isArchived: false,
        });
        if (!project) {
          throw ApiError.badRequest("Mentioned project not found in workspace");
        }
      } else if (m.kind === MESSAGE_MENTION_KIND.TASK) {
        const task = await Task.findOne({ _id: oid, workspaceId: wid });
        if (!task) {
          throw ApiError.badRequest("Mentioned task not found in workspace");
        }
        projectId = task.projectId;
      }

      normalized.push({
        kind: m.kind,
        id: oid,
        label,
        ...(projectId ? { projectId } : {}),
      });
    }

    return normalized;
  }

  static async saveMessage(
    workspaceId: string,
    senderId: string,
    content: string,
    mentionsInput: ChatMentionInput[] = []
  ): Promise<IMessage> {
    const trimmed = content?.trim();
    if (!trimmed) {
      throw ApiError.badRequest("Message content is required");
    }

    await this.assertMembership(workspaceId, senderId);
    const mentions = await this.validateMentions(workspaceId, mentionsInput);

    const message = await Message.create({
      workspaceId: new Types.ObjectId(workspaceId),
      senderId: new Types.ObjectId(senderId),
      content: trimmed,
      mentions,
    });

    const populated = await message.populate(POPULATE_SENDER);

    const userMentions = mentions.filter(
      (m) =>
        m.kind === MESSAGE_MENTION_KIND.USER && m.id.toString() !== senderId
    );

    if (userMentions.length > 0) {
      const actor = await User.findById(senderId).select("name");
      const actorName = actor?.name || "Someone";
      const uniqueIds = [
        ...new Set(userMentions.map((m) => m.id.toString())),
      ];

      await Promise.all(
        uniqueIds.map((recipientId) =>
          NotificationService.create({
            recipientId,
            workspaceId,
            type: NOTIFICATION_TYPE.CHAT_MENTIONED,
            message: `${actorName} mentioned you in chat`,
            entityId: message._id.toString(),
            entityType: NOTIFICATION_ENTITY_TYPE.MESSAGE,
          })
        )
      );
    }

    return populated;
  }

  static async getHistory(
    workspaceId: string,
    page = 1,
    limit = 50
  ): Promise<{ messages: IMessage[]; pagination: PaginationMeta }> {
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));
    const skip = (safePage - 1) * safeLimit;
    const wid = new Types.ObjectId(workspaceId);

    const [messages, total] = await Promise.all([
      Message.find({ workspaceId: wid })
        .populate(POPULATE_SENDER)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit),
      Message.countDocuments({ workspaceId: wid }),
    ]);

    return {
      messages,
      pagination: buildPaginationMeta(safePage, safeLimit, total),
    };
  }
}

export default ChatService;
