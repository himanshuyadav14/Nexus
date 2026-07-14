import { api } from "@/lib/api";
import { ApiSuccessResponse, PaginationMeta } from "@/types/api.types";

export interface ChatSender {
  _id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
}

export type ChatMentionKind = "USER" | "PROJECT" | "TASK";

export interface ChatMention {
  kind: ChatMentionKind;
  id: string;
  label: string;
  /** Present for TASK mentions (for deep-linking). */
  projectId?: string;
}

export interface ChatMessage {
  _id: string;
  workspaceId: string;
  senderId: ChatSender | string;
  content: string;
  mentions?: ChatMention[];
  createdAt: string;
  updatedAt?: string;
}

export interface ChatHistoryResult {
  messages: ChatMessage[];
  pagination: PaginationMeta;
}

export class ChatService {
  static async getHistory(
    workspaceId: string,
    params: { page?: number; limit?: number } = {}
  ): Promise<ChatHistoryResult> {
    const res = await api.get<
      ApiSuccessResponse<{
        messages: ChatMessage[];
        pagination: PaginationMeta;
      }>
    >(`/workspaces/${workspaceId}/chat`, {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 50,
      },
    });
    return res.data.data;
  }
}

export default ChatService;
