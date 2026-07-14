/**
 * Custom API error class.
 * Thrown inside controllers/services — caught by error.middleware.ts.
 *
 * Error shape:
 * { success: false, message: string, errors: Array<{ field?, message }> }
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors: { field?: string; message: string }[];
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    errors: { field?: string; message: string }[] = []
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true; // Marks this as a known, expected error

    // Maintain proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, ApiError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }

  // Factory helpers for common errors
  static badRequest(
    message: string,
    errors: { field?: string; message: string }[] = []
  ) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message: string = "Unauthorized") {
    return new ApiError(401, message);
  }

  static forbidden(message: string = "You do not have permission to perform this action") {
    return new ApiError(403, message);
  }

  static notFound(message: string = "Resource not found") {
    return new ApiError(404, message);
  }

  static conflict(message: string) {
    return new ApiError(409, message);
  }

  static internal(message: string = "Internal server error") {
    return new ApiError(500, message);
  }
}
