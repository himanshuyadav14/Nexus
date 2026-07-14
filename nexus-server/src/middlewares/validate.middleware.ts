import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";

/**
 * Validate request body against a Zod schema.
 * On failure → returns 400 with structured errors.
 * On success → req.body is replaced with the parsed (sanitized) data.
 *
 * Usage:
 *   router.post('/route', validate(createTaskSchema), controller)
 */
export const validate =
  (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((e) => ({
          field: e.path.map(String).join("."),
          message: e.message,
        })),
      });
      return;
    }

    // Replace body with parsed data (strips unknown fields, coerces types)
    req.body = result.data;
    next();
  };
