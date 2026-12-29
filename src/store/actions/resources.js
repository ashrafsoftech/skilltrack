/* Pure resource actions: create, update, delete and saved/completed toggle.
   Resource management lives inside Learning Details; a resource belongs to the
   current plan and may also be linked to one of its skills or topics. */

import { createId } from '../../lib/ids.js';
import { assertLinkOwnership } from '../../lib/linkValidation.js';
import { assertNoDanglingReferences } from '../../storage/integrity.js';
import { resourceInputSchema } from '../../storage/schema.js';
import { definedChanges } from './actionUtils.js';
import { ACTIVITY_TYPES, logActivity } from './activity.js';

const EDITABLE_RESOURCE_FIELDS = ['title', 'type', 'url', 'description', 'skillId', 'topicId'];

function pickEditable(changes) {
  const picked = {};
  for (const field of EDITABLE_RESOURCE_FIELDS) {
    if (changes && Object.prototype.hasOwnProperty.call(changes, field)) {
      picked[field] = changes[field];
    }
  }
  return picked;
}

function normalizedLinks(parsed) {
  return {
    planId: parsed.planId,
    skillId: parsed.skillId ?? null,
    topicId: parsed.topicId ?? null,
  };
}

export function createResource(data, input, now = new Date().toISOString()) {
  const parsed = resourceInputSchema.parse(input);
  assertLinkOwnership(data, normalizedLinks(parsed));

  const resource = {
    id: createId(),
    title: parsed.title,
    type: parsed.type,
    url: parsed.url,
    description: parsed.description,
    planId: parsed.planId,
    skillId: parsed.skillId ?? null,
    topicId: parsed.topicId ?? null,
    status: 'saved',
    createdAt: now,
  };

  const nextData = { ...data, resources: [...data.resources, resource] };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function updateResource(data, resourceId, changes) {
  const current = data.resources.find((resource) => resource.id === resourceId);
  if (!current) {
    throw new Error('Resource not found.');
  }

  // Only editable fields are taken from changes; planId and status stay fixed.
  const merged = { ...current, ...definedChanges(pickEditable(changes)) };
  const parsed = resourceInputSchema.parse(merged);
  assertLinkOwnership(data, normalizedLinks(parsed));

  const updated = {
    ...current,
    title: parsed.title,
    type: parsed.type,
    url: parsed.url,
    description: parsed.description,
    skillId: parsed.skillId ?? null,
    topicId: parsed.topicId ?? null,
  };

  const nextData = {
    ...data,
    resources: data.resources.map((resource) =>
      resource.id === resourceId ? updated : resource
    ),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function deleteResource(data, resourceId) {
  const exists = data.resources.some((resource) => resource.id === resourceId);
  if (!exists) {
    throw new Error('Resource not found.');
  }

  const nextData = {
    ...data,
    resources: data.resources.filter((resource) => resource.id !== resourceId),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function toggleResourceComplete(data, resourceId, now = new Date().toISOString()) {
  const resource = data.resources.find((item) => item.id === resourceId);
  if (!resource) {
    throw new Error('Resource not found.');
  }

  const isCompleting = resource.status !== 'completed';
  const updated = {
    ...resource,
    status: isCompleting ? 'completed' : 'saved',
  };

  let nextData = {
    ...data,
    resources: data.resources.map((item) => (item.id === resourceId ? updated : item)),
  };

  // Only the saved -> completed transition is logged.
  if (isCompleting) {
    nextData = logActivity(
      nextData,
      {
        type: ACTIVITY_TYPES.RESOURCE_COMPLETED,
        entityType: 'resource',
        entityId: resource.id,
        label: `Completed resource: ${resource.title}`,
      },
      now
    );
  }

  assertNoDanglingReferences(nextData);
  return nextData;
}
