import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError";
import { env } from "../config/env.config";

/**
 * Centralized error handling middleware.
 * Must be the LAST middleware registered in app.ts.
 *
 * Handles:
 * - ApiError (operational errors thrown deliberately)
 * - ZodError (validation failures from validate.middleware)
 * - Mongoose errors (CastError, ValidationError, duplicate key)
 * - Unknown errors (unexpected / programming errors)
 */
export const errorMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  // 1. Known operational ApiError
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
    return;
  }

  // 2. Zod validation error (should be caught by validate.middleware, but just in case)
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((e) => ({
        field: e.path.map(String).join("."),
        message: e.message,
      })),
    });
    return;
  }

  // 3. Mongoose CastError (invalid ObjectId)
  if (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    (err as { name: string }).name === "CastError"
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid ID format",
      errors: [],
    });
    return;
  }

  // 4. Mongoose duplicate key error
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: number }).code === 11000
  ) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
    const field = keyValue ? Object.keys(keyValue)[0] : "field";
    res.status(409).json({
      success: false,
      message: `${field} already exists`,
      errors: [{ field, message: `${field} already exists` }],
    });
    return;
  }

  // 5. Unknown / unexpected error — hide details in production
  const isDev = env.NODE_ENV === "development";
  const message =
    isDev && err instanceof Error ? err.message : "Internal server error";

  if (isDev) {
    console.error("🔥 Unexpected error:", err);
  }

  res.status(500).json({
    success: false,
    message,
    errors: [],
  });
};
