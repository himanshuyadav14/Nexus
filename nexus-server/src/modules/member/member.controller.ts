import { Request, Response } from "express";
import { MemberService } from "./member.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import { Role } from "../../constants/roles";

export class MemberController {
  /**
   * GET /api/workspaces/:workspaceId/members
   */
  static list = async (req: Request, res: Response): Promise<void> => {
    const members = await MemberService.list(req.workspaceId!);

    ApiResponse.success(res, 200, "Members fetched successfully", { members });
  };

  /**
   * GET /api/workspaces/:workspaceId/members/me
   */
  static getMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const membership = await MemberService.getMe(
      req.workspaceId!,
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "Membership fetched successfully", {
      membership,
    });
  };

  /**
   * PATCH /api/workspaces/:workspaceId/members/:memberId/role
   */
  static updateRole = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const { role } = req.body as { role: Role };

    const member = await MemberService.updateRole(
      req.workspaceId!,
      req.params.memberId as string,
      role,
      req.memberRole!,
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "Member role updated successfully", {
      member,
    });
  };

  /**
   * DELETE /api/workspaces/:workspaceId/members/:memberId
   */
  static remove = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    await MemberService.remove(
      req.workspaceId!,
      req.params.memberId as string,
      req.memberRole!,
      req.user._id.toString()
    );

    ApiResponse.success(res, 200, "Member removed successfully");
  };
}
