import { Request, Response } from "express";
import { CommentService } from "./comment.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

export class CommentController {
  static add = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const comment = await CommentService.add(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.taskId as string,
      req.user._id.toString(),
      {
        content: req.body.content,
        mentionIds: req.body.mentionIds,
        mentionEveryone: req.body.mentionEveryone,
        attachments: req.body.attachments,
      }
    );

    ApiResponse.success(res, 201, "Comment added successfully", { comment });
  };

  static list = async (req: Request, res: Response): Promise<void> => {
    const comments = await CommentService.list(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.taskId as string
    );

    ApiResponse.success(res, 200, "Comments fetched successfully", {
      comments,
    });
  };

  static remove = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    await CommentService.delete(
      req.workspaceId!,
      req.params.projectId as string,
      req.params.taskId as string,
      req.params.commentId as string,
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "Comment deleted successfully");
  };
}
