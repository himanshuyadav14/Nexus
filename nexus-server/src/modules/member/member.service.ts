import { Types } from "mongoose";
import { WorkspaceMember, IWorkspaceMember } from "../../models/workspaceMember.model";
import { ApiError } from "../../utils/ApiError";
import { ROLES, Role, hasMinimumRole } from "../../constants/roles";

export class MemberService {
  /**
   * List all members of a workspace (populated user info).
   */
  static async list(workspaceId: string) {
    const members = await WorkspaceMember.find({
      workspaceId: new Types.ObjectId(workspaceId),
    })
      .populate("userId", "name email avatarUrl")
      .sort({ joinedAt: 1 });

    return members;
  }

  /**
   * Get the current user's membership in a workspace.
   */
  static async getMe(workspaceId: string, userId: string) {
    const membership = await WorkspaceMember.findOne({
      workspaceId: new Types.ObjectId(workspaceId),
      userId: new Types.ObjectId(userId),
    }).populate("userId", "name email avatarUrl");

    if (!membership) {
      throw ApiError.notFound("Membership not found");
    }

    return membership;
  }

  /**
   * Update a member's role.
   * Rules:
   * - Cannot assign OWNER via this endpoint
   * - Cannot demote the sole OWNER
   * - Actor must outrank or equal target for role changes (ADMIN can change MEMBER; only OWNER can change ADMIN)
   */
  static async updateRole(
    workspaceId: string,
    memberId: string,
    newRole: Role,
    actorRole: Role,
    actorUserId: string
  ): Promise<IWorkspaceMember> {
    if (newRole === ROLES.OWNER) {
      throw ApiError.badRequest("Cannot assign OWNER role via role update");
    }

    if (!Object.values(ROLES).includes(newRole)) {
      throw ApiError.badRequest("Invalid role");
    }

    const member = await WorkspaceMember.findOne({
      _id: new Types.ObjectId(memberId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!member) {
      throw ApiError.notFound("Member not found");
    }

    // Cannot change your own role
    if (member.userId.toString() === actorUserId) {
      throw ApiError.badRequest("You cannot change your own role");
    }

    // Only OWNER can modify ADMIN (or higher) members
    if (
      member.role === ROLES.OWNER ||
      (member.role === ROLES.ADMIN && actorRole !== ROLES.OWNER)
    ) {
      throw ApiError.forbidden("Insufficient permissions to change this member's role");
    }

    // Actor must have ADMIN+ (already enforced by route authorize)
    if (!hasMinimumRole(actorRole, ROLES.ADMIN)) {
      throw ApiError.forbidden();
    }

    member.role = newRole;
    await member.save();

    return member.populate("userId", "name email avatarUrl");
  }

  /**
   * Remove a member from the workspace.
   */
  static async remove(
    workspaceId: string,
    memberId: string,
    actorRole: Role,
    actorUserId: string
  ): Promise<void> {
    const member = await WorkspaceMember.findOne({
      _id: new Types.ObjectId(memberId),
      workspaceId: new Types.ObjectId(workspaceId),
    });

    if (!member) {
      throw ApiError.notFound("Member not found");
    }

    if (member.userId.toString() === actorUserId) {
      throw ApiError.badRequest("You cannot remove yourself from the workspace");
    }

    if (member.role === ROLES.OWNER) {
      throw ApiError.forbidden("Cannot remove the workspace Owner");
    }

    if (member.role === ROLES.ADMIN && actorRole !== ROLES.OWNER) {
      throw ApiError.forbidden("Only the Owner can remove an Admin");
    }

    await member.deleteOne();
  }
}
