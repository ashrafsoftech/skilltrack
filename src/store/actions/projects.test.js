/* Unit tests for Phase 3 project actions, activity logging and delete cascade. */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../../storage/defaults.js';
import { findDanglingReferences } from '../../storage/integrity.js';
import { createPlan } from './plans.js';
import { createProject, deleteProject, updateProject } from './projects.js';
import { createResource } from './resources.js';
import { createSkill } from './skills.js';
import { createTask } from './tasks.js';
import { createTopic } from './topics.js';

const NOW = '2026-12-29T10:00:00.000Z';
const LATER = '2026-12-30T11:00:00.000Z';

function makeProjectData() {
  return createProject(
    createDefaultData(),
    {
      title: 'Portfolio',
      description: 'Personal site',
      startDate: '2026-12-29',
      targetDate: '2027-01-15',
      status: 'planned',
      technologies: 'React, vite, react',
      repoUrl: ' https://github.com/example/portfolio ',
      liveUrl: '  ',
    },
    NOW
  );
}

describe('createProject', () => {
  it('creates a normalized project, logs one project-created entry and returns new data', () => {
    const data = makeProjectData();
    expect(data.projects).toHaveLength(1);
    const project = data.projects[0];
    expect(project).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        title: 'Portfolio',
        description: 'Personal site',
        startDate: '2026-12-29',
        targetDate: '2027-01-15',
        status: 'planned',
        technologies: ['React', 'vite'],
        repoUrl: 'https://github.com/example/portfolio',
        liveUrl: null,
        createdAt: NOW,
        updatedAt: NOW,
      })
    );
    expect(data.activity).toHaveLength(1);
    expect(data.activity[0]).toEqual(
      expect.objectContaining({
        type: 'project-created',
        entityType: 'project',
        entityId: project.id,
        label: 'Created project: Portfolio',
        timestamp: NOW,
      })
    );
    expect(findDanglingReferences(data)).toEqual([]);
  });

  it('defaults status to planned and still logs only project-created when created completed', () => {
    const defaulted = createProject(createDefaultData(), { title: 'Default', startDate: '2026-12-29' }, NOW);
    expect(defaulted.projects[0].status).toBe('planned');
    expect(defaulted.projects[0].targetDate).toBeNull();
    expect(defaulted.projects[0].repoUrl).toBeNull();
    expect(defaulted.projects[0].liveUrl).toBeNull();

    const completed = createProject(
      createDefaultData(),
      { title: 'Already done', startDate: '2026-12-29', status: 'completed' },
      NOW
    );
    expect(completed.activity.map((entry) => entry.type)).toEqual(['project-created']);
  });

  it('rejects invalid project input without changing data', () => {
    const data = createDefaultData();
    const snapshot = JSON.stringify(data);
    expect(() => createProject(data, { title: '   ', startDate: '2026-12-29' }, NOW)).toThrow();
    expect(() => createProject(data, { title: 'Bad dates', startDate: '2026-12-29', targetDate: '2026-12-28' }, NOW)).toThrow();
    expect(() => createProject(data, { title: 'Bad status', startDate: '2026-12-29', status: 'archived' }, NOW)).toThrow();
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});

describe('updateProject', () => {
  it('validates the merged project, preserves id/createdAt, updates updatedAt and logs no ordinary edit', () => {
    const data = makeProjectData();
    const projectId = data.projects[0].id;
    const activityBefore = JSON.parse(JSON.stringify(data.activity));

    const next = updateProject(
      data,
      projectId,
      {
        title: '  New Portfolio  ',
        targetDate: '',
        status: 'in-progress',
        technologies: 'React, Node',
        repoUrl: '  ',
      },
      LATER
    );
    const updated = next.projects[0];
    expect(updated.title).toBe('New Portfolio');
    expect(updated.targetDate).toBeNull();
    expect(updated.status).toBe('in-progress');
    expect(updated.technologies).toEqual(['React', 'Node']);
    expect(updated.repoUrl).toBeNull();
    expect(updated.id).toBe(projectId);
    expect(updated.createdAt).toBe(NOW);
    expect(updated.updatedAt).toBe(LATER);
    expect(next.activity).toEqual(activityBefore);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('logs project-completed only on a non-completed to completed transition', () => {
    const data = makeProjectData();
    const projectId = data.projects[0].id;

    const started = updateProject(data, projectId, { status: 'in-progress' }, LATER);
    expect(started.activity).toHaveLength(1);

    const onHold = updateProject(started, projectId, { status: 'on-hold' }, LATER);
    expect(onHold.activity).toHaveLength(1);

    const completed = updateProject(onHold, projectId, { status: 'completed' }, LATER);
    expect(completed.activity).toHaveLength(2);
    expect(completed.activity[1]).toEqual(
      expect.objectContaining({
        type: 'project-completed',
        entityType: 'project',
        entityId: projectId,
        label: 'Completed project: Portfolio',
        timestamp: LATER,
      })
    );

    const reverted = updateProject(completed, projectId, { status: 'in-progress' }, LATER);
    expect(reverted.activity).toHaveLength(2);

    const completedAgain = updateProject(reverted, projectId, { status: 'completed' }, LATER);
    expect(completedAgain.activity).toHaveLength(3);

    const stillCompleted = updateProject(completedAgain, projectId, { title: 'Renamed' }, LATER);
    expect(stillCompleted.activity).toHaveLength(3);
  });

  it('rejects an invalid merged update, unknown project and leaves data unchanged', () => {
    const data = makeProjectData();
    const projectId = data.projects[0].id;
    const snapshot = JSON.stringify(data);
    expect(() => updateProject(data, projectId, { title: '   ' }, LATER)).toThrow();
    expect(() => updateProject(data, projectId, { targetDate: '2026-12-01' }, LATER)).toThrow(
      'Target date must be on or after the start date.'
    );
    expect(() => updateProject(data, projectId, { status: 'archived' }, LATER)).toThrow();
    expect(() => updateProject(data, 'missing', { title: 'X' }, LATER)).toThrow(
      'Project not found.'
    );
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});

describe('deleteProject cascade', () => {
  it('removes only the project, clears only matching task.projectId, and preserves all other data', () => {
    let data = createProject(
      createDefaultData(),
      { title: 'Project A', startDate: '2026-12-29' },
      NOW
    );
    const projectA = data.projects[0].id;
    data = createProject(data, { title: 'Project B', startDate: '2026-12-29' }, NOW);
    const projectB = data.projects[1].id;

    data = createPlan(
      data,
      {
        title: 'Plan',
        description: '',
        category: 'Frontend',
        startDate: '2026-12-29',
        targetDate: null,
      },
      NOW
    );
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Skill' });
    const skillId = data.skills[0].id;
    data = createTopic(data, skillId, { title: 'Topic' }, NOW);
    const topicId = data.topics[0].id;
    data = createResource(
      data,
      { title: 'Resource', type: 'article', url: 'https://x', planId, skillId, topicId },
      NOW
    );

    data = createTask(
      data,
      { title: 'Task A linked', planId, skillId, topicId, projectId: projectA },
      NOW
    );
    data = createTask(data, { title: 'Task A plain', projectId: projectA }, NOW);
    data = createTask(data, { title: 'Task B', projectId: projectB }, NOW);
    data = createTask(data, { title: 'Task unassigned' }, NOW);
    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    const snapshot = JSON.parse(JSON.stringify(data));

    const next = deleteProject(data, projectA);

    expect(next.projects.map((project) => project.id)).toEqual([projectB]);
    expect(next.tasks).toHaveLength(4);
    const linkedTask = next.tasks.find((task) => task.title === 'Task A linked');
    expect(linkedTask).toEqual({
      ...snapshot.tasks.find((task) => task.title === 'Task A linked'),
      projectId: null,
    });
    expect(linkedTask.planId).toBe(planId);
    expect(linkedTask.skillId).toBe(skillId);
    expect(linkedTask.topicId).toBe(topicId);
    expect(next.tasks.find((task) => task.title === 'Task A plain').projectId).toBeNull();
    expect(next.tasks.find((task) => task.title === 'Task B').projectId).toBe(projectB);
    expect(next.tasks.find((task) => task.title === 'Task unassigned')).toEqual(
      snapshot.tasks.find((task) => task.title === 'Task unassigned')
    );

    expect(next.plans).toEqual(snapshot.plans);
    expect(next.skills).toEqual(snapshot.skills);
    expect(next.topics).toEqual(snapshot.topics);
    expect(next.resources).toEqual(snapshot.resources);
    expect(next.activity).toEqual(activityBefore);
    expect(next.activity.some((entry) => entry.type === 'project-deleted')).toBe(false);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('throws for a missing project', () => {
    expect(() => deleteProject(createDefaultData(), 'missing')).toThrow('Project not found.');
  });
});
