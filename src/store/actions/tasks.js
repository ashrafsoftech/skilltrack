/* Pure task actions: create, update, delete and toggle completion.
   These follow the Phase 1 action pattern: input is the current data, output is
   a new data object, and persistence still happens through the store adapter. */

import { createId } from '../../lib/ids.js';
import { assertLinkOwnership } from '../../lib/linkValidation.js';
import { assertNoDanglingReferences } from '../../storage/integrity.js';
import { taskInputSchema } from '../../storage/schema.js';
import { definedChanges } from './actionUtils.js';
import { ACTIVITY_TYPES, logActivity } from './activity.js';

const EDITABLE_TASK_FIELDS = [
  'title',
  'description',
  'dueDate',
  'priority',
  'planId',
  'skillId',
  'topicId',
  'projectId',
];

function pickEditable(changes) {
  const picked = {};
  for (const field of EDITABLE_TASK_FIELDS) {
    if (changes && Object.prototype.hasOwnProperty.call(changes, field)) {
      picked[field] = changes[field];
    }
  }
  return picked;
}

function normalizedLinks(parsed) {
  return {
    planId: parsed.planId ?? null,
    skillId: parsed.skillId ?? null,
    topicId: parsed.topicId ?? null,
    projectId: parsed.projectId ?? null,
  };
}

export function createTask(data, input, now = new Date().toISOString()) {
  const parsed = taskInputSchema.parse(input);
  assertLinkOwnership(data, normalizedLinks(parsed));

  const task = {
    id: createId(),
    title: parsed.title,
    description: parsed.description,
    dueDate: parsed.dueDate,
    priority: parsed.priority,
    status: 'pending',
    completedAt: null,
    planId: parsed.planId ?? null,
    skillId: parsed.skillId ?? null,
    topicId: parsed.topicId ?? null,
    projectId: parsed.projectId ?? null,
    createdAt: now,
  };

  let nextData = { ...data, tasks: [...data.tasks, task] };
  nextData = logActivity(
    nextData,
    {
      type: ACTIVITY_TYPES.TASK_CREATED,
      entityType: 'task',
      entityId: task.id,
      label: `Created task: ${task.title}`,
    },
    now
  );
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function updateTask(data, taskId, changes) {
  const current = data.tasks.find((task) => task.id === taskId);
  if (!current) {
    throw new Error('Task not found.');
  }

  // Only the editable fields are taken from changes.
  const merged = { ...current, ...definedChanges(pickEditable(changes)) };
  const parsed = taskInputSchema.parse(merged);
  assertLinkOwnership(data, normalizedLinks(parsed));

  // Keep status, completedAt and createdAt untouched; projectId is editable in
  // Phase 3 and is preserved when the update does not mention it.
  const updated = {
    ...current,
    title: parsed.title,
    description: parsed.description,
    dueDate: parsed.dueDate,
    priority: parsed.priority,
    planId: parsed.planId ?? null,
    skillId: parsed.skillId ?? null,
    topicId: parsed.topicId ?? null,
    projectId: parsed.projectId ?? null,
  };

  const nextData = {
    ...data,
    tasks: data.tasks.map((task) => (task.id === taskId ? updated : task)),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function deleteTask(data, taskId) {
  const exists = data.tasks.some((task) => task.id === taskId);
  if (!exists) {
    throw new Error('Task not found.');
  }

  // Tasks are removed only; activity entries are kept unchanged.
  const nextData = {
    ...data,
    tasks: data.tasks.filter((task) => task.id !== taskId),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function toggleTaskComplete(data, taskId, now = new Date().toISOString()) {
  const task = data.tasks.find((item) => item.id === taskId);
  if (!task) {
    throw new Error('Task not found.');
  }

  const isCompleting = task.status !== 'completed';
  const updated = {
    ...task,
    status: isCompleting ? 'completed' : 'pending',
    completedAt: isCompleting ? now : null,
  };

  let nextData = {
    ...data,
    tasks: data.tasks.map((item) => (item.id === taskId ? updated : item)),
  };

  // Only the pending -> completed transition is logged.
  if (isCompleting) {
    nextData = logActivity(
      nextData,
      {
        type: ACTIVITY_TYPES.TASK_COMPLETED,
        entityType: 'task',
        entityId: task.id,
        label: `Completed task: ${task.title}`,
      },
      now
    );
  }

  assertNoDanglingReferences(nextData);
  return nextData;
}
