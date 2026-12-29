/* Unit tests for Phase 3 project progress selector. */

import { describe, expect, it } from 'vitest';
import { getProjectProgress } from './selectors.js';

function task(id, projectId, status = 'pending') {
  return {
    id,
    title: id,
    description: '',
    dueDate: null,
    priority: 'medium',
    status,
    completedAt: null,
    planId: null,
    skillId: null,
    topicId: null,
    projectId,
    createdAt: '2026-12-29T10:00:00.000Z',
  };
}

describe('getProjectProgress', () => {
  const project = { id: 'p1' };

  it('returns null when no tasks are assigned to the project', () => {
    expect(getProjectProgress(project, [])).toBeNull();
    expect(getProjectProgress(project, [task('t1', 'p2')])).toBeNull();
  });

  it('returns 0 when assigned tasks exist and none are completed', () => {
    expect(getProjectProgress(project, [task('t1', 'p1'), task('t2', 'p1')])).toBe(0);
  });

  it('returns the rounded completed percentage for assigned tasks', () => {
    expect(
      getProjectProgress(project, [
        task('t1', 'p1', 'completed'),
        task('t2', 'p1', 'pending'),
        task('t3', 'p1', 'pending'),
      ])
    ).toBe(33);
    expect(
      getProjectProgress(project, [
        task('t1', 'p1', 'completed'),
        task('t2', 'p1', 'pending'),
      ])
    ).toBe(50);
  });

  it('returns 100 when all assigned tasks are completed, ignoring other projects', () => {
    expect(
      getProjectProgress(project, [
        task('t1', 'p1', 'completed'),
        task('t2', 'p1', 'completed'),
        task('t3', 'p2', 'pending'),
      ])
    ).toBe(100);
  });

  it('counts tasks that are also linked to a learning plan', () => {
    const linked = { ...task('t1', 'p1', 'completed'), planId: 'plan-1' };
    expect(getProjectProgress(project, [linked, task('t2', 'p1')])).toBe(50);
  });
});
