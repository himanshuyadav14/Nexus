import { Response } from "express";

interface ApiResponseData {
  [key: string]: unknown;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/**
 * Standardised API success response.
 * Every endpoint MUST use this — no raw res.json() calls allowed.
 *
 * Shape:
 * { success: true, message: string, data: object }
 */
export class ApiResponse {
  static success(
    res: Response,
    statusCode: number = 200,
    message: string = "Success",
    data: ApiResponseData = {}
  ) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  static paginated(
    res: Response,
    message: string,
    data: ApiResponseData,
    pagination: PaginationMeta
  ) {
    return res.status(200).json({
      success: true,
      message,
      data: {
        ...data,
        pagination,
      },
    });
  }
}

/**
 * Build pagination meta from query params + total count.
 */
export const buildPaginationMeta = (
  page: number,
  limit: number,
  total: number
): PaginationMeta => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
