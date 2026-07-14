import { Types } from "mongoose";
import { Activity, IActivity } from "../models/activity.model";
import { ActivityType, EntityType } from "../constants/activityTypes";

export const ACTIVITY_FEED_LIMIT = 50;

export interface CreateActivityInput {
  workspaceId: string;
  projectId?: string | null;
  actorId: string;
  type: ActivityType;
  entityId: string;
  entityType: EntityType;
  metadata?: Record<string, unknown>;
}

const POPULATE_ACTOR = { path: "actorId", select: "name email avatarUrl" };

/**
 * Persist an activity log entry.
 * Failures are logged but never throw — mutations must not fail because of activity tracking.
 */
export async function createActivity(
  input: CreateActivityInput
): Promise<IActivity | null> {
  try {
    return await Activity.create({
      workspaceId: new Types.ObjectId(input.workspaceId),
      projectId: input.projectId
        ? new Types.ObjectId(input.projectId)
        : null,
      actorId: new Types.ObjectId(input.actorId),
      type: input.type,
      entityId: new Types.ObjectId(input.entityId),
      entityType: input.entityType,
      metadata: input.metadata ?? {},
    });
  } catch (error) {
    console.error("[activity] Failed to create activity:", error);
    return null;
  }
}

/**
 * Workspace activity feed — hard-capped at 50 (no pagination).
 */
export async function getWorkspaceActivity(
  workspaceId: string,
  limit: number = ACTIVITY_FEED_LIMIT
): Promise<IActivity[]> {
  const capped = Math.min(Math.max(1, limit), ACTIVITY_FEED_LIMIT);

  return Activity.find({ workspaceId: new Types.ObjectId(workspaceId) })
    .sort({ createdAt: -1 })
    .limit(capped)
    .populate(POPULATE_ACTOR);
}

/**
 * Project activity feed — hard-capped at 50 (no pagination).
 */
export async function getProjectActivity(
  workspaceId: string,
  projectId: string,
  limit: number = ACTIVITY_FEED_LIMIT
): Promise<IActivity[]> {
  const capped = Math.min(Math.max(1, limit), ACTIVITY_FEED_LIMIT);

  return Activity.find({
    workspaceId: new Types.ObjectId(workspaceId),
    projectId: new Types.ObjectId(projectId),
  })
    .sort({ createdAt: -1 })
    .limit(capped)
    .populate(POPULATE_ACTOR);
}
