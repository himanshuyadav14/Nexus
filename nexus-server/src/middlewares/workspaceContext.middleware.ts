import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import { Workspace } from "../models/workspace.model";
import { WorkspaceMember } from "../models/workspaceMember.model";
import { ApiError } from "../utils/ApiError";
import { Role } from "../constants/roles";

/**
 * Resolve workspace from :workspaceId param (accepts MongoDB ObjectId OR slug),
 * verify the authenticated user is a member, then attach:
 *   req.workspaceId  — string ObjectId
 *   req.memberRole   — OWNER | ADMIN | MEMBER
 *
 * Must run AFTER authenticate middleware.
 */
export const workspaceContext = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const param =
      (req.params.workspaceId as string | undefined) ||
      (req.params.workspaceSlug as string | undefined);

    if (!param) {
      throw ApiError.badRequest("Workspace identifier is required");
    }

    // Resolve by ObjectId or slug
    const isObjectId = Types.ObjectId.isValid(param) && String(new Types.ObjectId(param)) === param;
    const workspace = isObjectId
      ? await Workspace.findById(param)
      : await Workspace.findOne({ slug: param.toLowerCase() });

    if (!workspace) {
      throw ApiError.notFound("Workspace not found");
    }

    const membership = await WorkspaceMember.findOne({
      workspaceId: workspace._id,
      userId: req.user._id,
    });

    if (!membership) {
      throw ApiError.forbidden("You are not a member of this workspace");
    }

    req.workspaceId = (workspace._id as Types.ObjectId).toString();
    req.memberRole = membership.role as Role;

    next();
  } catch (error) {
    next(error);
  }
};
