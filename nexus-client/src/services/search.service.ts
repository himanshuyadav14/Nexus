import { api } from "@/lib/api";
import { ApiSuccessResponse } from "@/types/api.types";

export interface SearchProjectHit {
  _id: string;
  name: string;
  emoji?: string;
  color?: string;
  workspaceId: string;
}

export interface SearchTaskHit {
  _id: string;
  title: string;
  projectId: string;
  status: string;
  workspaceId: string;
}

export interface SearchDocumentHit {
  _id: string;
  title: string;
  projectId: string;
  emoji?: string;
  workspaceId: string;
}

export interface SearchResults {
  projects: SearchProjectHit[];
  tasks: SearchTaskHit[];
  documents: SearchDocumentHit[];
}

export class SearchService {
  static async search(
    workspaceId: string,
    q: string
  ): Promise<SearchResults> {
    const res = await api.get<ApiSuccessResponse<SearchResults>>("/search", {
      params: { workspaceId, q },
    });
    return res.data.data;
  }
}

export default SearchService;
