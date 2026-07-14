import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { ApiResponse } from "../../utils/ApiResponse";
import { env } from "../../config/env.config";
import { z } from "zod";
import { forgotPasswordSchema, resetPasswordSchema } from "./auth.validation";

const COOKIE_NAME = "jwt";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: (env.NODE_ENV === "production" ? "none" : "lax") as
    | "none"
    | "lax"
    | "strict",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export class AuthController {
  /**
   * POST /api/auth/register
   */
  static register = async (req: Request, res: Response): Promise<void> => {
    const { user, token } = await AuthService.register(req.body);

    // Set HttpOnly cookie
    res.cookie(COOKIE_NAME, token, cookieOptions);

    ApiResponse.success(res, 201, "Account registered successfully", { user });
  };

  /**
   * POST /api/auth/login
   */
  static login = async (req: Request, res: Response): Promise<void> => {
    const { user, token } = await AuthService.login(req.body);

    // Set HttpOnly cookie
    res.cookie(COOKIE_NAME, token, cookieOptions);

    ApiResponse.success(res, 200, "Logged in successfully", { user });
  };

  /**
   * POST /api/auth/logout
   */
  static logout = async (req: Request, res: Response): Promise<void> => {
    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite:
        env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const),
      path: "/",
    });

    ApiResponse.success(res, 200, "Logged out successfully");
  };

  /**
   * POST /api/auth/forgot-password
   */
  static forgotPassword = async (req: Request, res: Response): Promise<void> => {
    // Validate request body
    const { email } = forgotPasswordSchema.parse(req.body);

    const resetToken = await AuthService.generateResetToken(email);

    // For a portfolio demo without SMTP configuration, return the raw reset link directly in response
    // so the user can easily copy and test the flow.
    const resetLink = `${env.CLIENT_URL}/reset-password?token=${resetToken}`;

    ApiResponse.success(
      res,
      200,
      "Password reset link generated successfully. (Demo: check data.resetLink)",
      { resetLink, resetToken }
    );
  };

  /**
   * POST /api/auth/reset-password
   */
  static resetPassword = async (req: Request, res: Response): Promise<void> => {
    const { token, password } = resetPasswordSchema.parse(req.body);

    await AuthService.resetPassword(token, password);

    ApiResponse.success(res, 200, "Password reset successfully. You can now log in.");
  };
}
