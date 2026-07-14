import crypto from "crypto";
import { Types } from "mongoose";
import { Invitation, IInvitation, InviteRole } from "../../models/invitation.model";
import { WorkspaceMember } from "../../models/workspaceMember.model";
import { Workspace } from "../../models/workspace.model";
import { User } from "../../models/user.model";
import { ApiError } from "../../utils/ApiError";
import { INVITATION_STATUS } from "../../constants/common";
import { ROLES } from "../../constants/roles";
import { env } from "../../config/env.config";
import { createActivity } from "../../utils/activity.util";
import { ACTIVITY_TYPE, ENTITY_TYPE } from "../../constants/activityTypes";
import {
  NotificationService,
  NOTIFICATION_TYPE,
} from "../notification/notification.service";
import { NOTIFICATION_ENTITY_TYPE } from "../../models/notification.model";
import { emailCardHtml, sendEmail } from "../../utils/email.util";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const hashToken = (raw: string): string =>
  crypto.createHash("sha256").update(raw).digest("hex");

export class InvitationService {
  /**
   * Create a pending invitation and return invite link (raw token never stored).
   */
  static async create(
    workspaceId: string,
    invitedBy: string,
    email: string,
    role: InviteRole
  ): Promise<{ invitation: IInvitation; inviteLink: string; token: string }> {
    const normalizedEmail = email.toLowerCase().trim();

    // Already a member?
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const existingMember = await WorkspaceMember.findOne({
        workspaceId: new Types.ObjectId(workspaceId),
        userId: existingUser._id,
      });
      if (existingMember) {
        throw ApiError.conflict("User is already a member of this workspace");
      }
    }

    // Pending invite for same email?
    const pending = await Invitation.findOne({
      workspaceId: new Types.ObjectId(workspaceId),
      email: normalizedEmail,
      status: INVITATION_STATUS.PENDING,
      expiresAt: { $gt: new Date() },
    });
    if (pending) {
      throw ApiError.conflict("A pending invitation already exists for this email");
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);

    const invitation = await Invitation.create({
      workspaceId: new Types.ObjectId(workspaceId),
      invitedBy: new Types.ObjectId(invitedBy),
      email: normalizedEmail,
      role,
      token: tokenHash,
      status: INVITATION_STATUS.PENDING,
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
    });

    const populated = await Invitation.findById(invitation._id).populate(
      "invitedBy",
      "name email"
    );

    const inviteLink = `${env.CLIENT_URL}/invite/${rawToken}`;

    const workspace = await Workspace.findById(workspaceId).select("name");
    const inviter = populated?.invitedBy as
      | { name?: string; email?: string }
      | undefined;
    const inviterName = inviter?.name || "A teammate";
    const workspaceName = workspace?.name || "a workspace";

    void sendEmail({
      to: normalizedEmail,
      subject: "You've been invited to join Workspace on Nexus",
      html: emailCardHtml({
        title: `Join ${workspaceName} on Nexus`,
        body: `${inviterName} invited you to collaborate in <strong style="color:#fafafa;">${workspaceName}</strong>. Accept the invitation to start working with your team.`,
        ctaLabel: "Accept invitation",
        ctaHref: inviteLink,
        footerNote:
          "This invitation expires in 7 days. If you weren’t expecting it, you can ignore this email.",
      }),
    }).catch((err) => {
      console.error("[invitation] Failed to send invite email:", err);
    });

    return {
      invitation: populated as IInvitation,
      inviteLink,
      token: rawToken,
    };
  }

  /**
   * List pending (non-expired) invitations for a workspace.
   */
  static async listPending(workspaceId: string) {
    return Invitation.find({
      workspaceId: new Types.ObjectId(workspaceId),
      status: INVITATION_STATUS.PENDING,
      expiresAt: { $gt: new Date() },
    })
      .populate("invitedBy", "name email")
      .sort({ createdAt: -1 });
  }

  /**
   * Revoke / delete an invitation.
   */
  static async delete(workspaceId: string, invitationId: string): Promise<void> {
    const invitation = await Invitation.findOne({
      _id: new Types.ObjectId(invitationId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!invitation) {
      throw ApiError.notFound("Invitation not found");
    }

    await invitation.deleteOne();
  }

  /**
   * Verify a raw invite token — public.
   */
  static async verify(rawToken: string) {
    const tokenHash = hashToken(rawToken);

    const invitation = await Invitation.findOne({
      token: tokenHash,
      status: INVITATION_STATUS.PENDING,
    })
      .select("+token")
      .populate("invitedBy", "name email")
      .populate("workspaceId", "name slug logoUrl");

    if (!invitation) {
      throw ApiError.badRequest("Invitation is invalid or has already been used");
    }

    if (invitation.expiresAt < new Date()) {
      invitation.status = INVITATION_STATUS.EXPIRED;
      await invitation.save();
      throw ApiError.badRequest("Invitation has expired");
    }

    // Never expose token hash
    const json = invitation.toObject() as unknown as Record<string, unknown>;
    delete json.token;
    return json;
  }

  /**
   * Accept an invitation — authenticated user joins the workspace.
   */
  static async accept(rawToken: string, userId: string, userEmail: string) {
    const tokenHash = hashToken(rawToken);

    const invitation = await Invitation.findOne({
      token: tokenHash,
      status: INVITATION_STATUS.PENDING,
    }).select("+token");

    if (!invitation) {
      throw ApiError.badRequest("Invitation is invalid or has already been used");
    }

    return InvitationService.completeAccept(invitation, userId, userEmail);
  }

  /**
   * List pending invitations for the authenticated user's email.
   */
  static async listMine(userEmail: string) {
    const normalizedEmail = userEmail.toLowerCase().trim();
    return Invitation.find({
      email: normalizedEmail,
      status: INVITATION_STATUS.PENDING,
      expiresAt: { $gt: new Date() },
    })
      .populate("invitedBy", "name email")
      .populate("workspaceId", "name slug logoUrl")
      .sort({ createdAt: -1 });
  }

  /**
   * Accept by invitation id (no email-token needed when already logged in).
   */
  static async acceptById(
    invitationId: string,
    userId: string,
    userEmail: string
  ) {
    if (!Types.ObjectId.isValid(invitationId)) {
      throw ApiError.badRequest("Invalid invitation id");
    }

    const invitation = await Invitation.findOne({
      _id: new Types.ObjectId(invitationId),
      status: INVITATION_STATUS.PENDING,
    });

    if (!invitation) {
      throw ApiError.badRequest("Invitation is invalid or has already been used");
    }

    return InvitationService.completeAccept(invitation, userId, userEmail);
  }

  private static async completeAccept(
    invitation: IInvitation,
    userId: string,
    userEmail: string
  ) {
    if (invitation.expiresAt < new Date()) {
      invitation.status = INVITATION_STATUS.EXPIRED;
      await invitation.save();
      throw ApiError.badRequest("Invitation has expired");
    }

    // Invite email must match the accepting user's email
    if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
      throw ApiError.forbidden(
        "This invitation was sent to a different email address"
      );
    }

    const existing = await WorkspaceMember.findOne({
      workspaceId: invitation.workspaceId,
      userId: new Types.ObjectId(userId),
    });

    if (existing) {
      invitation.status = INVITATION_STATUS.ACCEPTED;
      await invitation.save();
      throw ApiError.conflict("You are already a member of this workspace");
    }

    const membership = await WorkspaceMember.create({
      workspaceId: invitation.workspaceId,
      userId: new Types.ObjectId(userId),
      role: invitation.role,
      joinedAt: new Date(),
    });

    invitation.status = INVITATION_STATUS.ACCEPTED;
    await invitation.save();

    const workspace = await Workspace.findById(invitation.workspaceId);

    await createActivity({
      workspaceId: invitation.workspaceId.toString(),
      actorId: userId,
      type: ACTIVITY_TYPE.MEMBER_JOINED,
      entityId: membership._id.toString(),
      entityType: ENTITY_TYPE.MEMBER,
      metadata: { role: invitation.role, via: "invitation" },
    });

    const acceptor = await User.findById(userId).select("name");
    const inviterId = invitation.invitedBy?.toString();

    if (inviterId && inviterId !== userId) {
      await NotificationService.create({
        recipientId: inviterId,
        workspaceId: invitation.workspaceId.toString(),
        type: NOTIFICATION_TYPE.INVITATION_ACCEPTED,
        message: `${acceptor?.name || "Someone"} accepted your invitation to ${workspace?.name || "the workspace"}`,
        entityId: membership._id.toString(),
        entityType: NOTIFICATION_ENTITY_TYPE.WORKSPACE_MEMBER,
      });
    }

    return { membership, workspace };
  }
}
