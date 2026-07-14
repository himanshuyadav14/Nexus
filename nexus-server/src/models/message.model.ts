import { Schema, model, Document, Types } from "mongoose";

export const MESSAGE_MENTION_KIND = {
  USER: "USER",
  PROJECT: "PROJECT",
  TASK: "TASK",
} as const;

export type MessageMentionKind =
  (typeof MESSAGE_MENTION_KIND)[keyof typeof MESSAGE_MENTION_KIND];

export interface IMessageMention {
  kind: MessageMentionKind;
  id: Types.ObjectId;
  label: string;
  /** Set for TASK mentions so clients can deep-link to the board. */
  projectId?: Types.ObjectId;
}

export interface IMessage extends Document {
  workspaceId: Types.ObjectId;
  senderId: Types.ObjectId;
  content: string;
  mentions: IMessageMention[];
  createdAt: Date;
  updatedAt: Date;
}

const messageMentionSchema = new Schema<IMessageMention>(
  {
    kind: {
      type: String,
      enum: Object.values(MESSAGE_MENTION_KIND),
      required: true,
    },
    id: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      required: false,
    },
  },
  { _id: false }
);

const messageSchema = new Schema<IMessage>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, "Message content is required"],
      trim: true,
      maxlength: [2000, "Message cannot exceed 2000 characters"],
    },
    mentions: {
      type: [messageMentionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

messageSchema.index({ workspaceId: 1, createdAt: -1 });

export const Message = model<IMessage>("Message", messageSchema);
