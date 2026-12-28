/* Unit tests for the activity log helper. */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../../storage/defaults.js';
import { ACTIVITY_TYPES, logActivity } from './activity.js';

describe('logActivity', () => {
  it('appends one entry with a generated id, timestamp and plain-text label', () => {
    const data = createDefaultData();
    const now = '2026-12-27T10:00:00.000Z';
    const next = logActivity(
      data,
      {
        type: ACTIVITY_TYPES.PLAN_CREATED,
        entityType: 'plan',
        entityId: 'plan-1',
        label: 'Created plan: Learn React',
      },
      now
    );

    expect(next.activity).toHaveLength(1);
    expect(next.activity[0]).toEqual({
      id: expect.any(String),
      type: 'plan-created',
      entityType: 'plan',
      entityId: 'plan-1',
      label: 'Created plan: Learn React',
      timestamp: now,
    });
    expect(next.activity[0].id.length).toBeGreaterThan(0);
    expect(data.activity).toHaveLength(0);
  });

  it('gives each entry a distinct id', () => {
    let data = createDefaultData();
    const entry = {
      type: 'skill-completed',
      entityType: 'skill',
      entityId: 'skill-1',
      label: 'Completed skill: Components',
    };
    data = logActivity(data, entry, '2026-12-27T10:00:00.000Z');
    data = logActivity(data, entry, '2026-12-27T10:00:00.000Z');
    expect(data.activity[0].id).not.toBe(data.activity[1].id);
  });
});
