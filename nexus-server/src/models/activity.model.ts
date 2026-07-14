import { Schema, model, Document, Types } from "mongoose";
import {
  ACTIVITY_TYPE,
  ENTITY_TYPE,
  ActivityType,
  EntityType,
} from "../constants/activityTypes";

export interface IActivity extends Document {
  workspaceId: Types.ObjectId;
  projectId?: Types.ObjectId | null;
  actorId: Types.ObjectId;
  type: ActivityType;
  entityId: Types.ObjectId;
  entityType: EntityType;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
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
      default: null,
      index: true,
    },
    actorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(ACTIVITY_TYPE),
      required: true,
      index: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    entityType: {
      type: String,
      enum: Object.values(ENTITY_TYPE),
      required: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ workspaceId: 1, createdAt: -1 });
activitySchema.index({ workspaceId: 1, projectId: 1, createdAt: -1 });

export const Activity = model<IActivity>("Activity", activitySchema);
