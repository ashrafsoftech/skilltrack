/* Activity log helper.
   Phase 1 logs plan-created, skill-completed and topic-completed.
   Phase 2 adds only task-created, task-completed and resource-completed.
   Labels are plain text and stay meaningful after deletion. */

import { createId } from '../../lib/ids.js';

export const ACTIVITY_TYPES = {
  PLAN_CREATED: 'plan-created',
  SKILL_COMPLETED: 'skill-completed',
  TOPIC_COMPLETED: 'topic-completed',
  TASK_CREATED: 'task-created',
  TASK_COMPLETED: 'task-completed',
  RESOURCE_COMPLETED: 'resource-completed',
};

// Append one activity entry and return a new data object.
export function logActivity(data, { type, entityType, entityId, label }, now = new Date().toISOString()) {
  const entry = {
    id: createId(),
    type,
    entityType,
    entityId,
    label,
    timestamp: now,
  };
  return { ...data, activity: [...data.activity, entry] };
}
