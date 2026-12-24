/* Unit tests for the Zod data schemas (the source of truth for saved data). */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from './defaults.js';
import { appDataSchema, envelopeSchema } from './schema.js';

function makeValidData() {
  const data = createDefaultData();
  const now = '2026-12-24T10:00:00.000Z';

  data.plans.push({
    id: 'plan-1',
    title: 'Learn React',
    description: 'Frontend fundamentals',
    category: 'Frontend',
    startDate: '2026-12-24',
    targetDate: null,
    status: 'active',
    sourceRoadmapId: null,
    createdAt: now,
    updatedAt: now,
  });
  data.skills.push({
    id: 'skill-1',
    planId: 'plan-1',
    title: 'Components',
    description: '',
    order: 0,
    completed: false,
    completedAt: null,
    targetDate: null,
  });
  data.topics.push({
    id: 'topic-1',
    skillId: 'skill-1',
    title: 'Props',
    order: 0,
    completed: false,
    completedAt: null,
  });
  data.tasks.push({
    id: 'task-1',
    title: 'Read docs',
    description: '',
    dueDate: '2026-12-30',
    priority: 'medium',
    status: 'pending',
    completedAt: null,
    planId: 'plan-1',
    skillId: 'skill-1',
    topicId: 'topic-1',
    projectId: null,
    createdAt: now,
  });
  data.resources.push({
    id: 'resource-1',
    title: 'React docs',
    type: 'documentation',
    url: 'https://react.dev',
    description: '',
    planId: 'plan-1',
    skillId: 'skill-1',
    topicId: 'topic-1',
    status: 'saved',
    createdAt: now,
  });
  data.projects.push({
    id: 'project-1',
    title: 'Portfolio',
    description: '',
    startDate: '2026-12-24',
    targetDate: null,
    status: 'planned',
    technologies: ['React'],
    repoUrl: null,
    liveUrl: null,
    createdAt: now,
    updatedAt: now,
  });
  data.activity.push({
    id: 'activity-1',
    type: 'plan-created',
    entityType: 'plan',
    entityId: 'plan-1',
    label: 'Created plan Learn React',
    timestamp: now,
  });

  return data;
}

describe('appDataSchema', () => {
  it('accepts the default data', () => {
    expect(appDataSchema.safeParse(createDefaultData()).success).toBe(true);
  });

  it('accepts valid data with linked items', () => {
    expect(appDataSchema.safeParse(makeValidData()).success).toBe(true);
  });

  it('accepts a personal note resource without a URL', () => {
    const data = makeValidData();
    data.resources[0] = {
      ...data.resources[0],
      type: 'note',
      url: null,
      skillId: null,
      topicId: null,
    };
    expect(appDataSchema.safeParse(data).success).toBe(true);
  });

  it('rejects a non-note resource without a URL', () => {
    const data = makeValidData();
    data.resources[0].url = null;
    expect(appDataSchema.safeParse(data).success).toBe(false);
  });

  it('rejects invalid field values', () => {
    const data = makeValidData();
    data.tasks[0].priority = 'urgent';
    expect(appDataSchema.safeParse(data).success).toBe(false);
  });

  it('rejects an invalid date-only value', () => {
    const data = makeValidData();
    data.plans[0].startDate = '24-12-2026';
    expect(appDataSchema.safeParse(data).success).toBe(false);
  });

  it('rejects missing required collections', () => {
    const data = makeValidData();
    delete data.projects;
    expect(appDataSchema.safeParse(data).success).toBe(false);
  });

  it('rejects a task topicId without a skillId', () => {
    const data = makeValidData();
    data.tasks[0].skillId = null;
    const result = appDataSchema.safeParse(data);
    expect(result.success).toBe(false);
    expect(result.error.issues.some((issue) => issue.path.includes('topicId'))).toBe(true);
  });

  it('rejects a task skillId without a planId', () => {
    const data = makeValidData();
    data.tasks[0].planId = null;
    const result = appDataSchema.safeParse(data);
    expect(result.success).toBe(false);
    expect(result.error.issues.some((issue) => issue.path.includes('skillId'))).toBe(true);
  });

  it('rejects a resource topicId without a skillId and a skillId without a planId', () => {
    const noSkill = makeValidData();
    noSkill.resources[0].skillId = null;
    expect(appDataSchema.safeParse(noSkill).success).toBe(false);

    const noPlan = makeValidData();
    noPlan.resources[0].planId = null;
    expect(appDataSchema.safeParse(noPlan).success).toBe(false);
  });
});

describe('envelopeSchema', () => {
  it('accepts a positive whole schemaVersion and object data', () => {
    expect(envelopeSchema.safeParse({ schemaVersion: 1, data: {} }).success).toBe(true);
    expect(envelopeSchema.safeParse({ schemaVersion: 5, data: { anything: true } }).success).toBe(true);
  });

  it('rejects a missing or invalid schemaVersion', () => {
    expect(envelopeSchema.safeParse({ data: {} }).success).toBe(false);
    expect(envelopeSchema.safeParse({ schemaVersion: 0, data: {} }).success).toBe(false);
    expect(envelopeSchema.safeParse({ schemaVersion: 1.5, data: {} }).success).toBe(false);
    expect(envelopeSchema.safeParse({ schemaVersion: '1', data: {} }).success).toBe(false);
  });

  it('rejects data that is not an object', () => {
    expect(envelopeSchema.safeParse({ schemaVersion: 1 }).success).toBe(false);
    expect(envelopeSchema.safeParse({ schemaVersion: 1, data: [] }).success).toBe(false);
    expect(envelopeSchema.safeParse({ schemaVersion: 1, data: 'text' }).success).toBe(false);
    expect(envelopeSchema.safeParse({ schemaVersion: 1, data: null }).success).toBe(false);
  });
});
