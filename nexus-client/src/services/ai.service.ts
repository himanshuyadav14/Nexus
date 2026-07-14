import { api } from "@/lib/api";
import { ApiSuccessResponse } from "@/types/api.types";

interface AIResult {
  result: string;
  provider: string;
}

export class AIService {
  static async improve(content: string): Promise<string> {
    const res = await api.post<ApiSuccessResponse<AIResult>>("/ai/improve", {
      content,
    });
    return res.data.data.result;
  }

  static async summarize(content: string): Promise<string> {
    const res = await api.post<ApiSuccessResponse<AIResult>>("/ai/summarize", {
      content,
    });
    return res.data.data.result;
  }

  static async continue(content: string): Promise<string> {
    const res = await api.post<ApiSuccessResponse<AIResult>>("/ai/continue", {
      content,
    });
    return res.data.data.result;
  }

  static async generateTaskDescription(title: string): Promise<string> {
    const res = await api.post<ApiSuccessResponse<AIResult>>(
      "/ai/generate-task-description",
      { title }
    );
    return res.data.data.result;
  }
}

export default AIService;
