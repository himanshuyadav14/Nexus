import { api } from "@/lib/api";
import { ApiSuccessResponse } from "@/types/api.types";

export interface CommentUser {
  _id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
}

export interface CommentAttachment {
  url: string;
  publicId?: string;
  name?: string;
  mimeType?: string;
}

export interface TaskComment {
  _id: string;
  taskId: string;
  userId: CommentUser | string;
  content: string;
  mentions?: CommentUser[] | string[];
  mentionEveryone?: boolean;
  attachments?: CommentAttachment[];
  createdAt: string;
  updatedAt?: string;
}

export interface AddCommentInput {
  content?: string;
  mentionIds?: string[];
  mentionEveryone?: boolean;
  attachments?: CommentAttachment[];
}

const base = (
  workspaceId: string,
  projectId: string,
  taskId: string
) =>
  `/workspaces/${workspaceId}/projects/${projectId}/tasks/${taskId}/comments`;

export class CommentService {
  static async list(
    workspaceId: string,
    projectId: string,
    taskId: string
  ): Promise<TaskComment[]> {
    const res = await api.get<
      ApiSuccessResponse<{ comments: TaskComment[] }>
    >(base(workspaceId, projectId, taskId));
    return res.data.data.comments;
  }

  static async add(
    workspaceId: string,
    projectId: string,
    taskId: string,
    input: AddCommentInput
  ): Promise<TaskComment> {
    const res = await api.post<ApiSuccessResponse<{ comment: TaskComment }>>(
      base(workspaceId, projectId, taskId),
      input
    );
    return res.data.data.comment;
  }

  static async remove(
    workspaceId: string,
    projectId: string,
    taskId: string,
    commentId: string
  ): Promise<void> {
    await api.delete(
      `${base(workspaceId, projectId, taskId)}/${commentId}`
    );
  }
}

export default CommentService;
