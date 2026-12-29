/* Pure project actions: create, update and delete.
   These follow the Phase 1/2 action pattern: input is the current data, output
   is a new data object, and persistence still happens through the store adapter. */

import { createId } from '../../lib/ids.js';
import { assertNoDanglingReferences } from '../../storage/integrity.js';
import { projectInputSchema } from '../../storage/schema.js';
import { definedChanges } from './actionUtils.js';
import { ACTIVITY_TYPES, logActivity } from './activity.js';

const EDITABLE_PROJECT_FIELDS = [
  'title',
  'description',
  'startDate',
  'targetDate',
  'status',
  'technologies',
  'repoUrl',
  'liveUrl',
];

function pickEditable(changes) {
  const picked = {};
  for (const field of EDITABLE_PROJECT_FIELDS) {
    if (changes && Object.prototype.hasOwnProperty.call(changes, field)) {
      picked[field] = changes[field];
    }
  }
  return picked;
}

export function createProject(data, input, now = new Date().toISOString()) {
  const parsed = projectInputSchema.parse(input);
  const project = {
    id: createId(),
    title: parsed.title,
    description: parsed.description,
    startDate: parsed.startDate,
    targetDate: parsed.targetDate,
    status: parsed.status,
    technologies: parsed.technologies,
    repoUrl: parsed.repoUrl,
    liveUrl: parsed.liveUrl,
    createdAt: now,
    updatedAt: now,
  };

  let nextData = { ...data, projects: [...data.projects, project] };
  nextData = logActivity(
    nextData,
    {
      type: ACTIVITY_TYPES.PROJECT_CREATED,
      entityType: 'project',
      entityId: project.id,
      label: `Created project: ${project.title}`,
    },
    now
  );
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function updateProject(data, projectId, changes, now = new Date().toISOString()) {
  const current = data.projects.find((project) => project.id === projectId);
  if (!current) {
    throw new Error('Project not found.');
  }

  // Only editable fields are taken from changes; validate the merged project.
  const merged = { ...current, ...definedChanges(pickEditable(changes)) };
  const validated = projectInputSchema.parse(merged);

  const updated = {
    ...current,
    title: validated.title,
    description: validated.description,
    startDate: validated.startDate,
    targetDate: validated.targetDate,
    status: validated.status,
    technologies: validated.technologies,
    repoUrl: validated.repoUrl,
    liveUrl: validated.liveUrl,
    updatedAt: now,
  };

  let nextData = {
    ...data,
    projects: data.projects.map((project) => (project.id === projectId ? updated : project)),
  };

  // Log only a transition from a non-completed status to completed.
  if (current.status !== 'completed' && validated.status === 'completed') {
    nextData = logActivity(
      nextData,
      {
        type: ACTIVITY_TYPES.PROJECT_COMPLETED,
        entityType: 'project',
        entityId: current.id,
        label: `Completed project: ${validated.title}`,
      },
      now
    );
  }

  assertNoDanglingReferences(nextData);
  return nextData;
}

export function deleteProject(data, projectId) {
  const exists = data.projects.some((project) => project.id === projectId);
  if (!exists) {
    throw new Error('Project not found.');
  }

  // Remove only the project. Tasks are kept with all other fields and learning
  // links intact; only projectId matching this deleted project is cleared.
  // Activity history and every other collection remain unchanged.
  const nextData = {
    ...data,
    projects: data.projects.filter((project) => project.id !== projectId),
    tasks: data.tasks.map((task) =>
      task.projectId === projectId ? { ...task, projectId: null } : task
    ),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}
