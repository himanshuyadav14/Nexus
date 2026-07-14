import crypto from "crypto";
import { User, IUser } from "../../models/user.model";
import { hashPassword, comparePassword } from "../../utils/hash.util";
import { generateToken } from "../../utils/token.util";
import { ApiError } from "../../utils/ApiError";
import { z } from "zod";
import {
  registerSchema,
  loginSchema,
} from "./auth.validation";
import { env } from "../../config/env.config";
import { emailCardHtml, sendEmail } from "../../utils/email.util";
// Activity tracker: registration is account-scoped (no workspaceId yet).
// MEMBER_JOINED is emitted on workspace create and invitation accept.

type RegisterDTO = z.infer<typeof registerSchema>;
type LoginDTO = z.infer<typeof loginSchema>;

export class AuthService {
  /**
   * Register a new user and return user + signed JWT token.
   */
  static async register(data: RegisterDTO): Promise<{ user: IUser; token: string }> {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw ApiError.conflict("Email address is already registered");
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash: hashedPassword,
    });

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    // Cast to any to safely delete properties on plain JS object
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userJson = user.toObject() as any;
    delete userJson.passwordHash;

    return {
      user: userJson as IUser,
      token,
    };
  }

  /**
   * Validate credentials, log in, and return user + signed JWT token.
   */
  static async login(data: LoginDTO): Promise<{ user: IUser; token: string }> {
    const user = await User.findOne({ email: data.email }).select("+passwordHash");
    if (!user) {
      throw ApiError.badRequest("Invalid email or password");
    }

    const isMatch = await comparePassword(data.password, user.passwordHash);
    if (!isMatch) {
      throw ApiError.badRequest("Invalid email or password");
    }

    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userJson = user.toObject() as any;
    delete userJson.passwordHash;

    return {
      user: userJson as IUser,
      token,
    };
  }

  /**
   * Generate forgot password reset token and return raw reset link string (for Clipboard / Mail).
   */
  static async generateResetToken(email: string): Promise<string> {
    const user = await User.findOne({ email });
    if (!user) {
      throw ApiError.notFound("No account found with this email address");
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry
    await user.save();

    const resetUrl = `${env.CLIENT_URL}/reset-password?token=${resetToken}`;

    void sendEmail({
      to: user.email,
      subject: "Reset your Nexus password",
      html: emailCardHtml({
        title: "Reset your password",
        body: `We received a request to reset the password for <strong style="color:#fafafa;">${user.email}</strong>. Click the button below to choose a new password. This link expires in 1 hour.`,
        ctaLabel: "Reset password",
        ctaHref: resetUrl,
        footerNote:
          "If you didn’t request a password reset, you can safely ignore this email. Your password won’t change.",
      }),
    }).catch((err) => {
      console.error("[auth] Failed to send reset email:", err);
    });

    return resetToken;
  }

  /**
   * Validate reset token and update user password.
   */
  static async resetPassword(token: string, newPassword: string): Promise<void> {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
      throw ApiError.badRequest("Password reset token is invalid or has expired");
    }

    user.passwordHash = await hashPassword(newPassword);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
  }
}
