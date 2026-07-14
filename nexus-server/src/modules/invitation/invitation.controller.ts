import { Request, Response } from "express";
import { InvitationService } from "./invitation.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import { InviteRole } from "../../models/invitation.model";

export class InvitationController {
  /**
   * POST /api/workspaces/:workspaceId/invitations
   */
  static create = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const { email, role } = req.body as { email: string; role?: InviteRole };

    const result = await InvitationService.create(
      req.workspaceId!,
      req.user._id.toString(),
      email,
      role || "MEMBER"
    );

    ApiResponse.success(res, 201, "Invitation created successfully", {
      invitation: result.invitation,
      inviteLink: result.inviteLink,
      token: result.token,
    });
  };

  /**
   * GET /api/workspaces/:workspaceId/invitations
   */
  static list = async (req: Request, res: Response): Promise<void> => {
    const invitations = await InvitationService.listPending(req.workspaceId!);

    ApiResponse.success(res, 200, "Invitations fetched successfully", {
      invitations,
    });
  };

  /**
   * DELETE /api/workspaces/:workspaceId/invitations/:invitationId
   */
  static remove = async (req: Request, res: Response): Promise<void> => {
    await InvitationService.delete(
      req.workspaceId!,
      req.params.invitationId as string
    );

    ApiResponse.success(res, 200, "Invitation revoked successfully");
  };

  /**
   * GET /api/invitations/verify/:token  (public)
   */
  static verify = async (req: Request, res: Response): Promise<void> => {
    const invitation = await InvitationService.verify(
      req.params.token as string
    );

    ApiResponse.success(res, 200, "Invitation is valid", { invitation });
  };

  /**
   * GET /api/invitations/mine  (authenticated)
   */
  static listMine = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const invitations = await InvitationService.listMine(req.user.email);

    ApiResponse.success(res, 200, "Invitations fetched successfully", {
      invitations,
    });
  };

  /**
   * POST /api/invitations/accept  (authenticated) body: { token }
   */
  static accept = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const { token } = req.body as { token: string };
    if (!token) {
      throw ApiError.badRequest("Invitation token is required");
    }

    const { membership, workspace } = await InvitationService.accept(
      token,
      req.user._id.toString(),
      req.user.email
    );

    ApiResponse.success(res, 200, "Invitation accepted successfully", {
      membership,
      workspace,
    });
  };

  /**
   * POST /api/invitations/accept-mine  (authenticated) body: { invitationId }
   */
  static acceptMine = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) throw ApiError.unauthorized();

    const { invitationId } = req.body as { invitationId: string };

    const { membership, workspace } = await InvitationService.acceptById(
      invitationId,
      req.user._id.toString(),
      req.user.email
    );

    ApiResponse.success(res, 200, "Invitation accepted successfully", {
      membership,
      workspace,
    });
  };
}
