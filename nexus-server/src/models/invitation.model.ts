import { Schema, model, Document, Types } from "mongoose";
import { ROLES, Role } from "../constants/roles";
import { INVITATION_STATUS, InvitationStatus } from "../constants/common";

export type InviteRole = Exclude<Role, "OWNER">;

export interface IInvitation extends Document {
  workspaceId: Types.ObjectId;
  invitedBy: Types.ObjectId;
  email: string;
  role: InviteRole;
  token: string;
  status: InvitationStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const invitationSchema = new Schema<IInvitation>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    role: {
      type: String,
      enum: [ROLES.ADMIN, ROLES.MEMBER],
      required: true,
      default: ROLES.MEMBER,
    },
    token: {
      type: String,
      required: true,
      select: false, // SHA-256 hash — never returned by default
    },
    status: {
      type: String,
      enum: Object.values(INVITATION_STATUS),
      default: INVITATION_STATUS.PENDING,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// MongoDB TTL — auto-delete documents after expiresAt
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Invitation = model<IInvitation>("Invitation", invitationSchema);
