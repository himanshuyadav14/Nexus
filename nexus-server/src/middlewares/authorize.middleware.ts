import { Request, Response, NextFunction, RequestHandler } from "express";
import { Role, hasMinimumRole } from "../constants/roles";
import { ApiError } from "../utils/ApiError";

/**
 * RBAC factory — checks that req.memberRole has at least the required minimum role.
 *
 * Usage:
 *   router.patch("/", authorize("ADMIN"), controller)
 *
 * Must run AFTER workspaceContext middleware (which sets req.memberRole).
 */
export const authorize = (minimumRole: Role): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.memberRole) {
      next(ApiError.forbidden("Workspace membership required"));
      return;
    }

    if (!hasMinimumRole(req.memberRole, minimumRole)) {
      next(
        ApiError.forbidden(
          `Requires ${minimumRole} role or higher`
        )
      );
      return;
    }

    next();
  };
};
