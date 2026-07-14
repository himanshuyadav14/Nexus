import { Request, Response } from "express";
import { UserService } from "./user.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";

export class UserController {
  /**
   * GET /api/user/me
   */
  static getMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized();
    }

    const user = await UserService.getUserProfile(req.user._id.toString());
    ApiResponse.success(res, 200, "User profile fetched successfully", { user });
  };
}
