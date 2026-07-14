import { api } from "@/lib/api";
import { RegisterInput, LoginInput } from "@/lib/validators";
import { ApiSuccessResponse } from "@/types/api.types";
import { User } from "@/types/auth.types";

export class AuthService {
  /**
   * Register a new user account.
   */
  static async register(data: RegisterInput): Promise<User> {
    const res = await api.post<ApiSuccessResponse<{ user: User }>>(
      "/auth/register",
      data
    );
    return res.data.data.user;
  }

  /**
   * Authenticate a user with email and password.
   */
  static async login(data: LoginInput): Promise<User> {
    const res = await api.post<ApiSuccessResponse<{ user: User }>>(
      "/auth/login",
      data
    );
    return res.data.data.user;
  }

  /**
   * Log out and clear cookies.
   */
  static async logout(): Promise<void> {
    await api.post<ApiSuccessResponse<void>>("/auth/logout");
  }

  /**
   * Request password recovery link.
   */
  static async forgotPassword(email: string): Promise<{ resetLink?: string; resetToken?: string }> {
    const res = await api.post<ApiSuccessResponse<{ resetLink?: string; resetToken?: string }>>(
      "/auth/forgot-password",
      { email }
    );
    return res.data.data;
  }

  /**
   * Update password using recovery token.
   */
  static async resetPassword(token: string, newPassword: string): Promise<void> {
    await api.post<ApiSuccessResponse<void>>("/auth/reset-password", {
      token,
      password: newPassword,
    });
  }
}
export default AuthService;
