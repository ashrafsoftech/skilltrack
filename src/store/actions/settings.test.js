/* Unit tests for Phase 4 weekly-goal validation and pure action. */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../../storage/defaults.js';
import { weeklyGoalInputSchema } from '../../storage/schema.js';
import { updateWeeklyGoal } from './settings.js';

describe('weeklyGoalInputSchema', () => {
  it('accepts whole numbers from 0 to 99 including string form values', () => {
    expect(weeklyGoalInputSchema.parse({ target: 0 }).target).toBe(0);
    expect(weeklyGoalInputSchema.parse({ target: 7 }).target).toBe(7);
    expect(weeklyGoalInputSchema.parse({ target: 99 }).target).toBe(99);
    expect(weeklyGoalInputSchema.parse({ target: ' 5 ' }).target).toBe(5);
  });

  it('rejects blank, non-numeric, decimal, negative and out-of-range values', () => {
    for (const target of ['', '   ', 'abc', '1.5', 1.5, -1, 100, null]) {
      expect(weeklyGoalInputSchema.safeParse({ target }).success).toBe(false);
    }
  });
});

describe('updateWeeklyGoal', () => {
  it('updates only settings.weeklyGoal.target, preserves everything else and logs no activity', () => {
    const data = createDefaultData();
    data.settings.theme = 'dark';
    data.settings.profile.name = 'Ashraf';
    data.settings.reminders.enabled = false;
    data.activity.push({
      id: 'a1',
      type: 'plan-created',
      entityType: 'plan',
      entityId: 'p1',
      label: 'Created plan: Existing',
      timestamp: '2026-12-29T10:00:00.000Z',
    });
    const snapshot = JSON.stringify(data);

    const next = updateWeeklyGoal(data, 8);
    expect(next.settings.weeklyGoal.target).toBe(8);
    expect(next.settings.theme).toBe('dark');
    expect(next.settings.profile.name).toBe('Ashraf');
    expect(next.settings.reminders.enabled).toBe(false);
    expect(next.activity).toEqual(data.activity);
    expect(next.activity).toHaveLength(1);
    expect(JSON.stringify(data)).toBe(snapshot);
  });

  it('accepts target 0 and 99 and rejects invalid values without changing data', () => {
    const data = createDefaultData();
    expect(updateWeeklyGoal(data, 0).settings.weeklyGoal.target).toBe(0);
    expect(updateWeeklyGoal(data, 99).settings.weeklyGoal.target).toBe(99);

    const snapshot = JSON.stringify(data);
    expect(() => updateWeeklyGoal(data, 100)).toThrow();
    expect(() => updateWeeklyGoal(data, -1)).toThrow();
    expect(() => updateWeeklyGoal(data, '')).toThrow();
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});
