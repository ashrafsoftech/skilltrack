/* Unit tests for Phase 2 resource actions, validation and logging. */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../../storage/defaults.js';
import { findDanglingReferences } from '../../storage/integrity.js';
import { createPlan } from './plans.js';
import {
  createResource,
  deleteResource,
  toggleResourceComplete,
  updateResource,
} from './resources.js';
import { createSkill } from './skills.js';
import { createTopic } from './topics.js';

const NOW = '2026-12-28T10:00:00.000Z';
const LATER = '2026-12-29T11:30:00.000Z';

function makeData() {
  let data = createPlan(
    createDefaultData(),
    {
      title: 'Plan',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-28',
      targetDate: null,
    },
    NOW
  );
  const planId = data.plans[0].id;
  data = createSkill(data, planId, { title: 'Skill' });
  const skillId = data.skills[0].id;
  data = createTopic(data, skillId, { title: 'Topic' }, NOW);
  return { data, planId, skillId, topicId: data.topics[0].id };
}

describe('resource validation and creation', () => {
  it('creates a saved resource with trimmed values, links and no activity entry', () => {
    const { data, planId, skillId, topicId } = makeData();
    const activityBefore = data.activity.length;
    const next = createResource(
      data,
      {
        title: '  React docs  ',
        type: 'documentation',
        url: '  https://react.dev  ',
        description: 'Official docs',
        planId,
        skillId,
        topicId,
      },
      LATER
    );

    expect(next.resources).toHaveLength(1);
    expect(next.resources[0]).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        title: 'React docs',
        type: 'documentation',
        url: 'https://react.dev',
        description: 'Official docs',
        planId,
        skillId,
        topicId,
        status: 'saved',
        createdAt: LATER,
      })
    );
    expect(next.activity).toHaveLength(activityBefore);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('accepts a note without a URL and stores null', () => {
    const { data, planId } = makeData();
    const next = createResource(data, { title: 'My note', type: 'note', url: '  ', planId }, NOW);
    expect(next.resources[0].url).toBeNull();
    expect(next.resources[0].skillId).toBeNull();
    expect(next.resources[0].topicId).toBeNull();
  });

  it('rejects missing title, non-note without URL, bad type and invalid/mismatched links', () => {
    const { data, planId, skillId, topicId } = makeData();
    const snapshot = JSON.stringify(data);
    expect(() => createResource(data, { title: ' ', type: 'article', url: 'https://x', planId }, NOW)).toThrow();
    expect(() => createResource(data, { title: 'Article', type: 'article', url: '', planId }, NOW)).toThrow();
    expect(() => createResource(data, { title: 'Bad type', type: 'book', url: 'https://x', planId }, NOW)).toThrow();
    expect(() => createResource(data, { title: 'No plan', type: 'article', url: 'https://x', planId: 'missing' }, NOW)).toThrow();
    expect(() => createResource(data, { title: 'Bad skill', type: 'article', url: 'https://x', planId, skillId: 'missing' }, NOW)).toThrow();
    expect(() => createResource(data, { title: 'Bad topic', type: 'article', url: 'https://x', planId, skillId, topicId: 'missing' }, NOW)).toThrow();
    expect(() => createResource(data, { title: 'No skill link', type: 'article', url: 'https://x', planId, topicId }, NOW)).toThrow();
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});

describe('update and delete resource', () => {
  it('updates editable fields, validates the whole resource and ignores planId/status/createdAt changes', () => {
    const { data, planId, skillId, topicId } = makeData();
    const withResource = createResource(
      data,
      { title: 'Old', type: 'article', url: 'https://old.example', planId, skillId, topicId },
      NOW
    );
    const id = withResource.resources[0].id;
    const activityBefore = withResource.activity.length;

    const next = updateResource(
      withResource,
      id,
      {
        title: '  New  ',
        type: 'note',
        url: '',
        descripton: 'ignored typo',
        description: 'A note',
        skillId: null,
        topicId: null,
        planId: 'other-plan',
        status: 'completed',
        createdAt: '2000-01-01T00:00:00.000Z',
      },
      LATER
    );

    const updated = next.resources[0];
    expect(updated.title).toBe('New');
    expect(updated.type).toBe('note');
    expect(updated.url).toBeNull();
    expect(updated.description).toBe('A note');
    expect(updated.skillId).toBeNull();
    expect(updated.topicId).toBeNull();
    expect(updated.planId).toBe(planId);
    expect(updated.status).toBe('saved');
    expect(updated.createdAt).toBe(NOW);
    expect(next.activity).toHaveLength(activityBefore);
  });

  it('rejects invalid merged updates without changing data', () => {
    const { data, planId, skillId } = makeData();
    const withResource = createResource(
      data,
      { title: 'Resource', type: 'article', url: 'https://x.example', planId, skillId },
      NOW
    );
    const id = withResource.resources[0].id;
    const snapshot = JSON.stringify(withResource);

    // Switching to a non-note and clearing the URL via the merged result is invalid.
    expect(() => updateResource(withResource, id, { type: 'video', url: '' })).toThrow();
    // Skill link without a plan link and mismatched ownership reject.
    expect(() => updateResource(withResource, id, { skillId: 'missing' })).toThrow();
    expect(() => updateResource(withResource, id, { topicId: 'missing' })).toThrow();
    expect(() => updateResource(withResource, 'missing', { title: 'X' })).toThrow('Resource not found.');
    expect(JSON.stringify(withResource)).toBe(snapshot);
  });

  it('deletes only the resource and keeps activity', () => {
    const { data, planId } = makeData();
    const withResource = createResource(
      data,
      { title: 'Delete me', type: 'article', url: 'https://x.example', planId },
      NOW
    );
    const next = deleteResource(withResource, withResource.resources[0].id);
    expect(next.resources).toHaveLength(0);
    expect(next.activity).toEqual(withResource.activity);
    expect(() => deleteResource(withResource, 'missing')).toThrow('Resource not found.');
  });
});

describe('resource completion logging', () => {
  it('logs resource-completed only on saved -> completed and never on reversion', () => {
    const { data, planId } = makeData();
    const withResource = createResource(
      data,
      { title: 'Watch tutorial', type: 'video', url: 'https://example.com/v', planId },
      NOW
    );
    const id = withResource.resources[0].id;
    const baseActivity = withResource.activity.length;

    const completed = toggleResourceComplete(withResource, id, LATER);
    expect(completed.resources[0].status).toBe('completed');
    expect(completed.resources[0]).not.toHaveProperty('completedAt');
    expect(completed.activity).toHaveLength(baseActivity + 1);
    expect(completed.activity[completed.activity.length - 1]).toEqual(
      expect.objectContaining({
        type: 'resource-completed',
        entityType: 'resource',
        entityId: id,
        label: 'Completed resource: Watch tutorial',
        timestamp: LATER,
      })
    );

    const reverted = toggleResourceComplete(completed, id, '2026-12-30T00:00:00.000Z');
    expect(reverted.resources[0].status).toBe('saved');
    expect(reverted.activity).toHaveLength(baseActivity + 1);
    expect(() => toggleResourceComplete(withResource, 'missing', NOW)).toThrow('Resource not found.');
  });
});
