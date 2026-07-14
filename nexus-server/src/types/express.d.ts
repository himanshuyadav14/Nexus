import { Request } from "express";
import { Types } from "mongoose";
import { Role } from "../constants/roles";

/**
 * Extends Express Request with authenticated user context.
 * Set by authenticate.middleware after JWT verification.
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        _id: Types.ObjectId;
        email: string;
        name: string;
      };
      workspaceId?: string;
      memberRole?: Role;
    }
  }
}

export {};
