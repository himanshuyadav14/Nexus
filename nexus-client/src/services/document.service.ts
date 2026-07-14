import { api } from "@/lib/api";
import { ApiSuccessResponse, PaginationMeta } from "@/types/api.types";
import { Document } from "@/types/document.types";

export interface ListDocumentsParams {
  page?: number;
  limit?: number;
}

export interface ListDocumentsResult {
  documents: Document[];
  pagination: PaginationMeta;
}

export interface CreateDocumentInput {
  title: string;
  emoji?: string;
  content?: Record<string, unknown>;
}

export interface UpdateDocumentInput {
  title?: string;
  emoji?: string;
  content?: Record<string, unknown>;
}

const base = (workspaceId: string, projectId: string) =>
  `/workspaces/${workspaceId}/projects/${projectId}/documents`;

export class DocumentService {
  static async list(
    workspaceId: string,
    projectId: string,
    params: ListDocumentsParams = {}
  ): Promise<ListDocumentsResult> {
    const res = await api.get<
      ApiSuccessResponse<{
        documents: Document[];
        pagination: PaginationMeta;
      }>
    >(base(workspaceId, projectId), {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
      },
    });
    return {
      documents: res.data.data.documents,
      pagination: res.data.data.pagination,
    };
  }

  static async getById(
    workspaceId: string,
    projectId: string,
    docId: string
  ): Promise<Document> {
    const res = await api.get<ApiSuccessResponse<{ document: Document }>>(
      `${base(workspaceId, projectId)}/${docId}`
    );
    return res.data.data.document;
  }

  static async create(
    workspaceId: string,
    projectId: string,
    data: CreateDocumentInput
  ): Promise<Document> {
    const res = await api.post<ApiSuccessResponse<{ document: Document }>>(
      base(workspaceId, projectId),
      data
    );
    return res.data.data.document;
  }

  static async update(
    workspaceId: string,
    projectId: string,
    docId: string,
    data: UpdateDocumentInput
  ): Promise<Document> {
    const res = await api.put<ApiSuccessResponse<{ document: Document }>>(
      `${base(workspaceId, projectId)}/${docId}`,
      data
    );
    return res.data.data.document;
  }

  static async updateContent(
    workspaceId: string,
    projectId: string,
    docId: string,
    content: Record<string, unknown>
  ): Promise<Document> {
    return this.update(workspaceId, projectId, docId, { content });
  }

  static async delete(
    workspaceId: string,
    projectId: string,
    docId: string
  ): Promise<void> {
    await api.delete(`${base(workspaceId, projectId)}/${docId}`);
  }
}

export default DocumentService;
