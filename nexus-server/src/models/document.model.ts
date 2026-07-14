import { Schema, model, Document, Types } from "mongoose";

/**
 * Minimal Document model for search + future TipTap editor milestone.
 */
export interface IDocument extends Document {
  workspaceId: Types.ObjectId;
  projectId: Types.ObjectId;
  title: string;
  content?: Record<string, unknown>;
  emoji: string;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<IDocument>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    content: {
      type: Schema.Types.Mixed,
      default: {},
    },
    emoji: {
      type: String,
      default: "📄",
      trim: true,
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
  },
  { timestamps: true }
);

documentSchema.index({ workspaceId: 1, title: 1 });

export const Doc = model<IDocument>("Document", documentSchema);
