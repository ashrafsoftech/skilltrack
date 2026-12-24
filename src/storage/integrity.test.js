/* Unit tests for findDanglingReferences (missing and mismatched links). */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from './defaults.js';
import { findDanglingReferences } from './integrity.js';

const NOW = '2026-12-24T10:00:00.000Z';

function makeLinkedData() {
  const data = createDefaultData();
  data.plans.push(
    {
      id: 'plan-1',
      title: 'Plan 1',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-24',
      targetDate: null,
      status: 'active',
      sourceRoadmapId: null,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'plan-2',
      title: 'Plan 2',
      description: '',
      category: 'Backend',
      startDate: '2026-12-24',
      targetDate: null,
      status: 'active',
      sourceRoadmapId: null,
      createdAt: NOW,
      updatedAt: NOW,
    }
  );
  data.skills.push(
    {
      id: 'skill-1',
      planId: 'plan-1',
      title: 'Skill 1',
      description: '',
      order: 0,
      completed: false,
      completedAt: null,
      targetDate: null,
    },
    {
      id: 'skill-2',
      planId: 'plan-2',
      title: 'Skill 2',
      description: '',
      order: 0,
      completed: false,
      completedAt: null,
      targetDate: null,
    }
  );
  data.topics.push(
    {
      id: 'topic-1',
      skillId: 'skill-1',
      title: 'Topic 1',
      order: 0,
      completed: false,
      completedAt: null,
    },
    {
      id: 'topic-2',
      skillId: 'skill-2',
      title: 'Topic 2',
      order: 0,
      completed: false,
      completedAt: null,
    }
  );
  data.projects.push({
    id: 'project-1',
    title: 'Project 1',
    description: '',
    startDate: '2026-12-24',
    targetDate: null,
    status: 'planned',
    technologies: [],
    repoUrl: null,
    liveUrl: null,
    createdAt: NOW,
    updatedAt: NOW,
  });
  return data;
}

function makeTask(overrides = {}) {
  return {
    id: 'task-1',
    title: 'Task',
    description: '',
    dueDate: null,
    priority: 'low',
    status: 'pending',
    completedAt: null,
    planId: 'plan-1',
    skillId: 'skill-1',
    topicId: 'topic-1',
    projectId: null,
    createdAt: NOW,
    ...overrides,
  };
}

function makeResource(overrides = {}) {
  return {
    id: 'resource-1',
    title: 'Resource',
    type: 'article',
    url: 'https://example.com',
    description: '',
    planId: 'plan-1',
    skillId: 'skill-1',
    topicId: 'topic-1',
    status: 'saved',
    createdAt: NOW,
    ...overrides,
  };
}

describe('findDanglingReferences', () => {
  it('reports nothing for clean linked data', () => {
    const data = makeLinkedData();
    data.tasks.push(makeTask({ projectId: 'project-1' }));
    data.resources.push(makeResource());

    expect(findDanglingReferences(data)).toEqual([]);
  });

  it('reports missing skill and plan references', () => {
    const data = makeLinkedData();
    data.skills.push({
      id: 'skill-orphan',
      planId: 'missing-plan',
      title: 'Orphan skill',
      description: '',
      order: 0,
      completed: false,
      completedAt: null,
      targetDate: null,
    });
    data.topics.push({
      id: 'topic-orphan',
      skillId: 'missing-skill',
      title: 'Orphan topic',
      order: 0,
      completed: false,
      completedAt: null,
    });

    const problems = findDanglingReferences(data);

    expect(problems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'missing', entityType: 'skill', entityId: 'skill-orphan', field: 'planId' }),
        expect.objectContaining({ kind: 'missing', entityType: 'topic', entityId: 'topic-orphan', field: 'skillId' }),
      ])
    );
    expect(problems).toHaveLength(2);
  });

  it('reports missing task and resource links', () => {
    const data = makeLinkedData();
    data.tasks.push(
      makeTask({ id: 'task-plan', planId: 'missing-plan', skillId: null, topicId: null }),
      makeTask({ id: 'task-skill', planId: 'plan-1', skillId: 'missing-skill', topicId: null }),
      makeTask({ id: 'task-topic', planId: 'plan-1', skillId: 'skill-1', topicId: 'missing-topic' }),
      makeTask({ id: 'task-project', planId: null, skillId: null, topicId: null, projectId: 'missing-project' })
    );
    data.resources.push(
      makeResource({ id: 'resource-plan', planId: 'missing-plan', skillId: null, topicId: null }),
      makeResource({ id: 'resource-skill', skillId: 'missing-skill', topicId: null }),
      makeResource({ id: 'resource-topic', topicId: 'missing-topic' })
    );

    const problems = findDanglingReferences(data);
    const missing = problems.filter((problem) => problem.kind === 'missing');

    expect(missing).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ entityType: 'task', entityId: 'task-plan', field: 'planId' }),
        expect.objectContaining({ entityType: 'task', entityId: 'task-skill', field: 'skillId' }),
        expect.objectContaining({ entityType: 'task', entityId: 'task-topic', field: 'topicId' }),
        expect.objectContaining({ entityType: 'task', entityId: 'task-project', field: 'projectId' }),
        expect.objectContaining({ entityType: 'resource', entityId: 'resource-plan', field: 'planId' }),
        expect.objectContaining({ entityType: 'resource', entityId: 'resource-skill', field: 'skillId' }),
        expect.objectContaining({ entityType: 'resource', entityId: 'resource-topic', field: 'topicId' }),
      ])
    );
    expect(problems).toHaveLength(7);
  });

  it('reports mismatched plan-skill and skill-topic relationships', () => {
    const data = makeLinkedData();
    data.tasks.push(
      // skill-1 belongs to plan-1, not plan-2
      makeTask({ id: 'task-mismatch-skill', planId: 'plan-2', skillId: 'skill-1', topicId: null }),
      // topic-2 belongs to skill-2, not skill-1
      makeTask({ id: 'task-mismatch-topic', planId: 'plan-1', skillId: 'skill-1', topicId: 'topic-2' })
    );
    data.resources.push(
      makeResource({ id: 'resource-mismatch-skill', planId: 'plan-2', skillId: 'skill-1', topicId: null }),
      makeResource({ id: 'resource-mismatch-topic', planId: 'plan-1', skillId: 'skill-1', topicId: 'topic-2' })
    );

    const problems = findDanglingReferences(data);
    const mismatches = problems.filter((problem) => problem.kind === 'mismatch');

    expect(mismatches).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ entityType: 'task', entityId: 'task-mismatch-skill', field: 'skillId' }),
        expect.objectContaining({ entityType: 'task', entityId: 'task-mismatch-topic', field: 'topicId' }),
        expect.objectContaining({ entityType: 'resource', entityId: 'resource-mismatch-skill', field: 'skillId' }),
        expect.objectContaining({ entityType: 'resource', entityId: 'resource-mismatch-topic', field: 'topicId' }),
      ])
    );
    expect(problems).toHaveLength(4);
  });

  it('reports a mismatch when a skill or topic link is missing its parent link', () => {
    const data = makeLinkedData();
    data.tasks.push(makeTask({ id: 'task-no-plan', planId: null, skillId: 'skill-1', topicId: null }));

    const problems = findDanglingReferences(data);

    expect(problems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'mismatch', entityType: 'task', entityId: 'task-no-plan', field: 'skillId' }),
      ])
    );
  });
});
