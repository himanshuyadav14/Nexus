import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import { verifyToken } from "../utils/token.util";
import { ApiError } from "../utils/ApiError";
import { User } from "../models/user.model";

/**
 * Authentication Middleware.
 * Decodes the JWT from HttpOnly cookie or Authorization header.
 * Attaches the resolved user's model payload to req.user.
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1. Get token from HttpOnly cookie or Bearer header
    let token = req.cookies.jwt;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      throw ApiError.unauthorized("Authentication required");
    }

    // 2. Verify token signature
    const decoded = verifyToken(token);

    // 3. Confirm user still exists in database
    const user = await User.findById(decoded.userId).select("+email");

    if (!user) {
      throw ApiError.unauthorized("User session not found");
    }

    // 4. Attach request payload
    req.user = {
      _id: user._id as Types.ObjectId,
      email: user.email,
      name: user.name,
    };

    next();
  } catch (error) {
    next(ApiError.unauthorized("Session expired or invalid"));
  }
};
