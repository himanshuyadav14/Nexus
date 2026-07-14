import { Request, Response } from "express";
import { AIService } from "./ai.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

function readString(body: unknown, key: string): string {
  if (!body || typeof body !== "object") return "";
  const value = (body as Record<string, unknown>)[key];
  return typeof value === "string" ? value : "";
}

export class AIController {
  static improve = async (req: Request, res: Response): Promise<void> => {
    const content = readString(req.body, "content");
    const result = await AIService.improve(content);
    ApiResponse.success(res, 200, "Content improved", {
      result,
      provider: AIService.getActiveProvider(),
    });
  };

  static summarize = async (req: Request, res: Response): Promise<void> => {
    const content = readString(req.body, "content");
    const result = await AIService.summarize(content);
    ApiResponse.success(res, 200, "Content summarized", {
      result,
      provider: AIService.getActiveProvider(),
    });
  };

  static continue = async (req: Request, res: Response): Promise<void> => {
    const content = readString(req.body, "content");
    const result = await AIService.continue(content);
    ApiResponse.success(res, 200, "Content continued", {
      result,
      provider: AIService.getActiveProvider(),
    });
  };

  static generateTaskDescription = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const title = readString(req.body, "title");
    if (!title.trim()) {
      throw ApiError.badRequest("Title is required");
    }
    const result = await AIService.generateTaskDescription(title);
    ApiResponse.success(res, 200, "Task description generated", {
      result,
      provider: AIService.getActiveProvider(),
    });
  };
}
