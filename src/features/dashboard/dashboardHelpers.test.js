/* Unit tests for Phase 4 Dashboard display helpers. */

import { describe, expect, it } from 'vitest';
import {
  formatActivityTimestamp,
  formatShortDate,
  getDashboardActivePlans,
  getDashboardProjects,
  getDashboardRecentActivity,
  getWelcomeMessage,
} from './dashboardHelpers.js';

const plan = (id, overrides = {}) => ({
  id,
  title: id,
  description: '',
  category: 'Frontend',
  startDate: '2026-12-01',
  targetDate: null,
  status: 'active',
  sourceRoadmapId: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  ...overrides,
});

const project = (id, overrides = {}) => ({
  id,
  title: id,
  description: '',
  startDate: '2026-12-01',
  targetDate: null,
  status: 'in-progress',
  technologies: [],
  repoUrl: null,
  liveUrl: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  ...overrides,
});

describe('dashboardHelpers', () => {
  it('builds welcome messages from profile name with fallback', () => {
    expect(getWelcomeMessage({ profile: { name: '' } })).toBe('Welcome to SkillTrack');
    expect(getWelcomeMessage({ profile: { name: '   ' } })).toBe('Welcome to SkillTrack');
    expect(getWelcomeMessage({ profile: { name: 'Ashraf' } })).toBe('Welcome back, Ashraf');
    expect(getWelcomeMessage(undefined)).toBe('Welcome to SkillTrack');
  });

  it('selects up to 4 active plans sorted by updatedAt then createdAt desc', () => {
    const plans = [
      plan('old', { status: 'completed', updatedAt: '2026-12-30T10:00:00.000Z' }),
      plan('one', { updatedAt: '2026-12-02T10:00:00.000Z' }),
      plan('two', { updatedAt: '2026-12-05T10:00:00.000Z' }),
      plan('three', { updatedAt: '2026-12-05T10:00:00.000Z', createdAt: '2026-12-03T10:00:00.000Z' }),
      plan('four', { updatedAt: '2026-12-03T10:00:00.000Z' }),
      plan('five', { updatedAt: '2026-12-01T10:00:00.000Z' }),
    ];
    const active = getDashboardActivePlans(plans);
    expect(active).toHaveLength(4);
    expect(active.map((item) => item.id)).toEqual(['three', 'two', 'four', 'one']);
  });

  it('selects up to 4 non-completed projects sorted by updatedAt then createdAt desc', () => {
    const projects = [
      project('done', { status: 'completed', updatedAt: '2026-12-31T10:00:00.000Z' }),
      project('p1', { updatedAt: '2026-12-01T10:00:00.000Z' }),
      project('p2', { updatedAt: '2026-12-04T10:00:00.000Z', status: 'planned' }),
      project('p3', { updatedAt: '2026-12-03T10:00:00.000Z', status: 'on-hold' }),
      project('p4', { updatedAt: '2026-12-02T10:00:00.000Z' }),
      project('p5', { updatedAt: '2026-11-30T10:00:00.000Z' }),
    ];
    expect(getDashboardProjects(projects).map((item) => item.id)).toEqual([
      'p2',
      'p3',
      'p4',
      'p1',
    ]);
  });

  it('returns latest 5 activity entries newest first', () => {
    const activity = Array.from({ length: 7 }, (_, index) => ({
      id: `a${index}`,
      timestamp: `2026-12-0${index + 1}T10:00:00.000Z`,
      label: `Entry ${index}`,
    }));
    expect(getDashboardRecentActivity(activity).map((item) => item.id)).toEqual([
      'a6',
      'a5',
      'a4',
      'a3',
      'a2',
    ]);
  });

  it('formats short dates and activity timestamps', () => {
    expect(formatShortDate('2026-12-30')).toBe('Dec 30, 2026');
    expect(formatActivityTimestamp('2026-12-30T10:05:00.000Z')).toMatch(/2026/);
  });
});
