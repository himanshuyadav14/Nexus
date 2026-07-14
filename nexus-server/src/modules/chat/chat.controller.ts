import { Request, Response } from "express";
import { ChatService } from "./chat.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

export class ChatController {
  /**
   * GET /api/workspaces/:workspaceId/chat
   */
  static getHistory = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const result = await ChatService.getHistory(
      req.workspaceId!,
      req.query.page ? Number(req.query.page) : 1,
      req.query.limit ? Number(req.query.limit) : 50
    );

    ApiResponse.paginated(
      res,
      "Chat history fetched successfully",
      { messages: result.messages },
      result.pagination
    );
  };
}
