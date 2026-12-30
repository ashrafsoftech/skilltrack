/* Unit tests for Phase 4 weekly learning goal and weekly activity selectors. */

import { describe, expect, it } from 'vitest';
import {
  getWeeklyActivity,
  getWeeklyGoalProgress,
  getWeeklyLearningTasks,
} from './selectors.js';

const TODAY = '2026-12-30'; // Wednesday; current week Mon 2026-12-28 .. Sun 2027-01-03
const NOW = '2026-12-30T10:00:00.000Z';

function localIso(year, month, day, hour = 12) {
  return new Date(year, month - 1, day, hour).toISOString();
}

function makeTask(overrides = {}) {
  return {
    id: overrides.id ?? 't1',
    title: overrides.title ?? 'Task',
    description: '',
    dueDate: null,
    priority: 'medium',
    status: 'completed',
    completedAt: localIso(2026, 12, 30),
    planId: null,
    skillId: null,
    topicId: null,
    projectId: null,
    createdAt: NOW,
    ...overrides,
  };
}

describe('getWeeklyLearningTasks', () => {
  it('counts completed tasks whose local completion date is Monday through today inclusive', () => {
    const tasks = [
      makeTask({ id: 'monday', completedAt: localIso(2026, 12, 28) }),
      makeTask({ id: 'today', completedAt: localIso(2026, 12, 30) }),
      makeTask({ id: 'pending', status: 'pending', completedAt: null }),
      makeTask({ id: 'no-date', completedAt: null }),
      makeTask({ id: 'before-week', completedAt: localIso(2026, 12, 27) }),
      makeTask({ id: 'future-in-week', completedAt: localIso(2026, 12, 31) }),
      makeTask({ id: 'next-week', completedAt: localIso(2027, 1, 4) }),
    ];

    expect(getWeeklyLearningTasks(tasks, TODAY).map((task) => task.id)).toEqual([
      'monday',
      'today',
    ]);
  });

  it('excludes project-only tasks but counts plan-linked, project+plan and unlinked tasks', () => {
    const tasks = [
      makeTask({ id: 'project-only', projectId: 'p1', planId: null }),
      makeTask({ id: 'plan-only', planId: 'plan1' }),
      makeTask({ id: 'project-and-plan', projectId: 'p1', planId: 'plan1' }),
      makeTask({ id: 'no-links' }),
      makeTask({ id: 'plan-skill-topic', planId: 'plan1', skillId: 's1', topicId: 't1' }),
    ];

    expect(getWeeklyLearningTasks(tasks, TODAY).map((task) => task.id)).toEqual([
      'plan-only',
      'project-and-plan',
      'no-links',
      'plan-skill-topic',
    ]);
  });

  it('uses the local completion date rather than UTC date slicing', () => {
    // This timestamp is the previous local date in negative-offset zones and
    // the next local date in positive-offset zones depending on time; construct
    // it from local calendar date so the expectation is timezone-independent.
    const lateLocal = new Date(2026, 11, 30, 23, 59).toISOString();
    const earlyLocal = new Date(2026, 11, 31, 0, 1).toISOString();
    const tasks = [
      makeTask({ id: 'today-late', completedAt: lateLocal }),
      makeTask({ id: 'tomorrow-early', completedAt: earlyLocal }),
    ];
    expect(getWeeklyLearningTasks(tasks, TODAY).map((task) => task.id)).toEqual(['today-late']);
  });

  it('respects Sunday/Monday week boundaries', () => {
    const sunday = '2026-12-27';
    const tasks = [
      makeTask({ id: 'previous-monday', completedAt: localIso(2026, 12, 21) }),
      makeTask({ id: 'previous-sunday', completedAt: localIso(2026, 12, 20) }),
    ];
    expect(getWeeklyLearningTasks(tasks, sunday).map((task) => task.id)).toEqual([
      'previous-monday',
    ]);
  });
});

describe('getWeeklyGoalProgress', () => {
  it('returns the weekly learning-task count and the stored target', () => {
    const tasks = [
      makeTask({ id: 'one', completedAt: localIso(2026, 12, 29) }),
      makeTask({ id: 'two', completedAt: localIso(2026, 12, 30) }),
      makeTask({ id: 'future', completedAt: localIso(2026, 12, 31) }),
      makeTask({ id: 'project-only', projectId: 'p1', planId: null }),
    ];
    expect(getWeeklyGoalProgress(tasks, { weeklyGoal: { target: 5 } }, TODAY)).toEqual({
      count: 2,
      target: 5,
    });
  });

  it('handles target 0 without dividing', () => {
    const tasks = [makeTask({ completedAt: localIso(2026, 12, 30) })];
    expect(getWeeklyGoalProgress(tasks, { weeklyGoal: { target: 0 } }, TODAY)).toEqual({
      count: 1,
      target: 0,
    });
  });
});

describe('getWeeklyActivity', () => {
  it('returns seven Monday-Sunday days with future days zero and total equal to goal count', () => {
    const tasks = [
      makeTask({ id: 'mon', completedAt: localIso(2026, 12, 28) }),
      makeTask({ id: 'wed', completedAt: localIso(2026, 12, 30) }),
      makeTask({ id: 'future-in-week', completedAt: localIso(2026, 12, 31) }),
      makeTask({ id: 'project-only', projectId: 'p1', planId: null }),
    ];

    const activity = getWeeklyActivity(tasks, TODAY);
    expect(activity.map((day) => day.dayLabel)).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ]);
    expect(activity.map((day) => day.date)).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
    expect(activity.map((day) => day.count)).toEqual([1, 0, 1, 0, 0, 0, 0]);
    expect(activity.reduce((sum, day) => sum + day.count, 0)).toBe(
      getWeeklyLearningTasks(tasks, TODAY).length
    );
    expect(getWeeklyGoalProgress(tasks, { weeklyGoal: { target: 5 } }, TODAY).count).toBe(
      activity.reduce((sum, day) => sum + day.count, 0)
    );
  });

  it('never counts a future-dated task in a future day', () => {
    const tasks = [makeTask({ id: 'future', completedAt: localIso(2026, 12, 31) })];
    const activity = getWeeklyActivity(tasks, TODAY);
    expect(activity.reduce((sum, day) => sum + day.count, 0)).toBe(0);
    expect(activity.find((day) => day.date === '2026-12-31').count).toBe(0);
  });
});
