import { Schema, model, Document, Types } from "mongoose";

export interface IProject extends Document {
  workspaceId: Types.ObjectId;
  name: string;
  description?: string;
  emoji: string;
  color: string;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      maxlength: [100, "Project name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    emoji: {
      type: String,
      default: "📁",
      trim: true,
    },
    color: {
      type: String,
      default: "#111111",
      match: [/^#[0-9a-fA-F]{6}$/, "Color must be a valid hex code"],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ workspaceId: 1, isArchived: 1, name: 1 });

export const Project = model<IProject>("Project", projectSchema);
