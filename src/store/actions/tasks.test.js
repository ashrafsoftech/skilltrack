/* Unit tests for Phase 2 task actions, validation, selectors and logging. */

import { describe, expect, it } from 'vitest';
import { addDays } from '../../lib/dates.js';
import {
  filterTasks,
  getOverdueTasks,
  getUpcomingTasks,
  isTaskOverdue,
  isTaskUpcoming,
  sortTasks,
} from '../../lib/selectors.js';
import { createDefaultData } from '../../storage/defaults.js';
import { findDanglingReferences } from '../../storage/integrity.js';
import { createPlan } from './plans.js';
import { createSkill } from './skills.js';
import { createTopic } from './topics.js';
import { createTask, deleteTask, toggleTaskComplete, updateTask } from './tasks.js';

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

describe('task validation and creation', () => {
  it('creates a pending task, stores optional links, logs one task-created entry and sets projectId null', () => {
    const { data, planId, skillId, topicId } = makeData();
    const activityBefore = data.activity.length;
    const next = createTask(
      data,
      {
        title: '  Read React docs  ',
        description: 'Hooks chapter',
        dueDate: '2026-12-30',
        priority: 'high',
        planId,
        skillId,
        topicId,
      },
      LATER
    );

    expect(next.tasks).toHaveLength(1);
    const task = next.tasks[0];
    expect(task).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        title: 'Read React docs',
        description: 'Hooks chapter',
        dueDate: '2026-12-30',
        priority: 'high',
        status: 'pending',
        completedAt: null,
        planId,
        skillId,
        topicId,
        projectId: null,
        createdAt: LATER,
      })
    );
    expect(next.activity).toHaveLength(activityBefore + 1);
    expect(next.activity[next.activity.length - 1]).toEqual(
      expect.objectContaining({
        type: 'task-created',
        entityType: 'task',
        entityId: task.id,
        label: 'Created task: Read React docs',
        timestamp: LATER,
      })
    );
    expect(data.tasks).toHaveLength(0);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('defaults priority to medium and blank dueDate to null', () => {
    const { data } = makeData();
    const next = createTask(data, { title: 'Simple task', dueDate: '' }, NOW);
    expect(next.tasks[0].priority).toBe('medium');
    expect(next.tasks[0].dueDate).toBeNull();
    expect(next.tasks[0].description).toBe('');
    expect(next.tasks[0].planId).toBeNull();
  });

  it('rejects invalid title, date, priority, unknown links and mismatched links without changing data', () => {
    const { data, planId, skillId, topicId } = makeData();
    const snapshot = JSON.stringify(data);
    expect(() => createTask(data, { title: '   ' }, NOW)).toThrow();
    expect(() => createTask(data, { title: 'Task', dueDate: '2026-13-01' }, NOW)).toThrow();
    expect(() => createTask(data, { title: 'Task', priority: 'urgent' }, NOW)).toThrow();
    expect(() => createTask(data, { title: 'Task', planId: 'missing' }, NOW)).toThrow();
    expect(() => createTask(data, { title: 'Task', planId, skillId: 'missing' }, NOW)).toThrow();
    expect(() =>
      createTask(data, { title: 'Task', planId, skillId, topicId: 'missing' }, NOW)
    ).toThrow();
    expect(() => createTask(data, { title: 'Task', skillId }, NOW)).toThrow();
    expect(() => createTask(data, { title: 'Task', planId, topicId }, NOW)).toThrow();
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});

describe('update and delete task', () => {
  it('updates editable fields, validates merged task and preserves status/completedAt/createdAt and an unmentioned projectId', () => {
    const { data } = makeData();
    const withTask = createTask(
      data,
      { title: 'Old', priority: 'low', dueDate: '2026-12-28' },
      NOW
    );
    const completed = toggleTaskComplete(withTask, withTask.tasks[0].id, LATER);
    const taskId = completed.tasks[0].id;
    // Existing saved project link from before Phase 3 must be preserved by an
    // unrelated update that does not mention projectId.
    const withProject = {
      ...completed,
      projects: [
        {
          id: 'p-1',
          title: 'Saved project',
          description: '',
          startDate: '2026-12-01',
          targetDate: null,
          status: 'planned',
          technologies: [],
          repoUrl: null,
          liveUrl: null,
          createdAt: NOW,
          updatedAt: NOW,
        },
      ],
      tasks: completed.tasks.map((task) => (task.id === taskId ? { ...task, projectId: 'p-1' } : task)),
    };
    const activityBefore = withProject.activity.length;

    const next = updateTask(
      withProject,
      taskId,
      {
        title: '  New title  ',
        priority: 'high',
        dueDate: '',
        status: 'pending',
        completedAt: null,
        createdAt: 'bad',
      },
      LATER
    );
    const updated = next.tasks[0];
    expect(updated.title).toBe('New title');
    expect(updated.priority).toBe('high');
    expect(updated.dueDate).toBeNull();
    expect(updated.status).toBe('completed');
    expect(updated.completedAt).toBe(LATER);
    expect(updated.createdAt).toBe(NOW);
    expect(updated.projectId).toBe('p-1');
    expect(next.activity).toHaveLength(activityBefore);
  });

  it('accepts changing or clearing projectId and rejects an unknown project', () => {
    const { data } = makeData();
    const withTask = createTask(data, { title: 'Assign me' }, NOW);
    const taskId = withTask.tasks[0].id;
    const withProject = {
      ...withTask,
      projects: [
        {
          id: 'p-1',
          title: 'Project one',
          description: '',
          startDate: '2026-12-01',
          targetDate: null,
          status: 'planned',
          technologies: [],
          repoUrl: null,
          liveUrl: null,
          createdAt: NOW,
          updatedAt: NOW,
        },
      ],
    };

    const assigned = updateTask(withProject, taskId, { projectId: 'p-1' }, LATER);
    expect(assigned.tasks[0].projectId).toBe('p-1');

    const cleared = updateTask(assigned, taskId, { projectId: null }, LATER);
    expect(cleared.tasks[0].projectId).toBeNull();

    const snapshot = JSON.stringify(withProject);
    expect(() => updateTask(withProject, taskId, { projectId: 'missing' })).toThrow(
      'Selected project was not found.'
    );
    expect(JSON.stringify(withProject)).toBe(snapshot);
  });

  it('rejects an invalid merged update and leaves stored data unchanged', () => {
    const { data, planId, skillId } = makeData();
    const withTask = createTask(data, { title: 'Task', planId, skillId }, NOW);
    const taskId = withTask.tasks[0].id;
    const snapshot = JSON.stringify(withTask);
    expect(() => updateTask(withTask, taskId, { title: '   ' })).toThrow();
    expect(() => updateTask(withTask, taskId, { planId: null })).toThrow();
    expect(() => updateTask(withTask, taskId, { skillId: 'missing' })).toThrow();
    expect(() => updateTask(withTask, 'missing', { title: 'X' })).toThrow('Task not found.');
    expect(JSON.stringify(withTask)).toBe(snapshot);
  });

  it('deletes only the task, preserves activity and throws for missing task', () => {
    const { data } = makeData();
    const withTask = createTask(data, { title: 'Delete me' }, NOW);
    const activityBefore = JSON.parse(JSON.stringify(withTask.activity));
    const next = deleteTask(withTask, withTask.tasks[0].id);
    expect(next.tasks).toHaveLength(0);
    expect(next.activity).toEqual(activityBefore);
    expect(() => deleteTask(withTask, 'missing')).toThrow('Task not found.');
  });
});

describe('task completion logging', () => {
  it('logs task-completed only on pending -> completed and never on un-complete', () => {
    const { data } = makeData();
    const withTask = createTask(data, { title: 'Complete me' }, NOW);
    const taskId = withTask.tasks[0].id;
    const baseActivity = withTask.activity.length;

    const completed = toggleTaskComplete(withTask, taskId, LATER);
    expect(completed.tasks[0].status).toBe('completed');
    expect(completed.tasks[0].completedAt).toBe(LATER);
    expect(completed.activity).toHaveLength(baseActivity + 1);
    expect(completed.activity[completed.activity.length - 1]).toEqual(
      expect.objectContaining({
        type: 'task-completed',
        entityType: 'task',
        entityId: taskId,
        label: 'Completed task: Complete me',
        timestamp: LATER,
      })
    );

    const reverted = toggleTaskComplete(completed, taskId, '2026-12-30T00:00:00.000Z');
    expect(reverted.tasks[0].status).toBe('pending');
    expect(reverted.tasks[0].completedAt).toBeNull();
    expect(reverted.activity).toHaveLength(baseActivity + 1);
    expect(() => toggleTaskComplete(withTask, 'missing', NOW)).toThrow('Task not found.');
  });
});

describe('task selectors and date helpers', () => {
  const task = (overrides = {}) => ({
    id: 't',
    title: 'Task',
    description: '',
    dueDate: '2026-12-28',
    priority: 'medium',
    status: 'pending',
    completedAt: null,
    planId: null,
    skillId: null,
    topicId: null,
    projectId: null,
    createdAt: NOW,
    ...overrides,
  });
  const today = '2026-12-28';

  it('treats pending due dates before today as overdue and only those', () => {
    expect(isTaskOverdue(task({ dueDate: '2026-12-27' }), today)).toBe(true);
    expect(isTaskOverdue(task({ dueDate: today }), today)).toBe(false);
    expect(isTaskOverdue(task({ dueDate: '2026-12-29' }), today)).toBe(false);
    expect(isTaskOverdue(task({ dueDate: '2026-12-27', status: 'completed' }), today)).toBe(false);
    expect(isTaskOverdue(task({ dueDate: null }), today)).toBe(false);
    expect(getOverdueTasks([task({ dueDate: '2026-12-27' }), task({ dueDate: today })], today)).toHaveLength(1);
  });

  it('uses the approved upcoming boundary: today through today + 7 inclusive, completed neither', () => {
    expect(isTaskUpcoming(task({ dueDate: today }), today)).toBe(true);
    expect(isTaskUpcoming(task({ dueDate: addDays(today, 7) }), today)).toBe(true);
    expect(isTaskUpcoming(task({ dueDate: addDays(today, 8) }), today)).toBe(false);
    expect(isTaskUpcoming(task({ dueDate: '2026-12-27' }), today)).toBe(false);
    expect(isTaskUpcoming(task({ dueDate: today, status: 'completed' }), today)).toBe(false);
    expect(isTaskUpcoming(task({ dueDate: null }), today)).toBe(false);
    expect(getUpcomingTasks([task({ dueDate: addDays(today, 7) }), task({ dueDate: addDays(today, 8) })], today)).toHaveLength(1);
  });

  it('addDays handles month and year boundaries', () => {
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
    expect(addDays('2026-02-25', 5)).toBe('2026-03-02');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('filters by status, priority and plan without project or weekly filters', () => {
    const tasks = [
      task({ id: '1', status: 'pending', priority: 'high', planId: 'p1' }),
      task({ id: '2', status: 'completed', priority: 'low', planId: 'p2' }),
      task({ id: '3', status: 'pending', priority: 'medium', planId: null }),
    ];
    expect(filterTasks(tasks, { status: 'pending' }).map((t) => t.id)).toEqual(['1', '3']);
    expect(filterTasks(tasks, { priority: 'high' }).map((t) => t.id)).toEqual(['1']);
    expect(filterTasks(tasks, { planId: 'p2' }).map((t) => t.id)).toEqual(['2']);
    expect(filterTasks(tasks, { status: 'completed', priority: 'high' })).toHaveLength(0);
  });

  it('sorts tasks by due date with no-due-date last, priority and created date', () => {
    const tasks = [
      task({ id: 'none', dueDate: null, priority: 'low', createdAt: '2026-01-01T00:00:00.000Z' }),
      task({ id: 'late', dueDate: '2027-01-10', priority: 'high', createdAt: '2026-03-01T00:00:00.000Z' }),
      task({ id: 'soon', dueDate: '2026-12-29', priority: 'medium', createdAt: '2026-02-01T00:00:00.000Z' }),
    ];
    expect(sortTasks(tasks, 'due-asc').map((t) => t.id)).toEqual(['soon', 'late', 'none']);
    expect(sortTasks(tasks, 'priority').map((t) => t.id)).toEqual(['late', 'soon', 'none']);
    expect(sortTasks(tasks, 'created').map((t) => t.id)).toEqual(['late', 'soon', 'none']);
  });
});
