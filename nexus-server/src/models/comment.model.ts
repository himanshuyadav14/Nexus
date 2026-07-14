import { Schema, model, Document, Types } from "mongoose";

export interface ICommentAttachment {
  url: string;
  publicId?: string;
  name?: string;
  mimeType?: string;
}

export interface IComment extends Document {
  taskId: Types.ObjectId;
  userId: Types.ObjectId;
  content: string;
  mentions: Types.ObjectId[];
  mentionEveryone: boolean;
  attachments: ICommentAttachment[];
  createdAt: Date;
  updatedAt: Date;
}

const attachmentSchema = new Schema<ICommentAttachment>(
  {
    url: { type: String, required: true },
    publicId: { type: String },
    name: { type: String },
    mimeType: { type: String },
  },
  { _id: false }
);

const commentSchema = new Schema<IComment>(
  {
    taskId: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    content: {
      type: String,
      default: "",
      trim: true,
      maxlength: [2000, "Comment cannot exceed 2000 characters"],
    },
    mentions: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    mentionEveryone: {
      type: Boolean,
      default: false,
    },
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
  },
  { timestamps: true }
);

commentSchema.index({ taskId: 1, createdAt: 1 });

export const Comment = model<IComment>("Comment", commentSchema);
