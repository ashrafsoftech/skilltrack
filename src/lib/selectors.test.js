/* Unit tests for getSkillProgress and getPlanProgress. */

import { describe, expect, it } from 'vitest';
import { getPlanProgress, getSkillProgress } from './selectors.js';

function topic(id, skillId, completed) {
  return { id, skillId, title: id, order: 0, completed, completedAt: null };
}

function skill(id, planId, completed = false, order = 0) {
  return {
    id,
    planId,
    title: id,
    description: '',
    order,
    completed,
    completedAt: null,
    targetDate: null,
  };
}

describe('getSkillProgress', () => {
  it('returns 0 or 1 for a skill with no topics based on its own checkbox', () => {
    expect(getSkillProgress(skill('s1', 'p1', false), [])).toBe(0);
    expect(getSkillProgress(skill('s1', 'p1', true), [])).toBe(1);
  });

  it('returns completed topics divided by total topics', () => {
    const topics = [topic('t1', 's1', true), topic('t2', 's1', false)];
    expect(getSkillProgress(skill('s1', 'p1'), topics)).toBe(0.5);
  });

  it('returns 0 and 1 at the edges of detailed tracking', () => {
    expect(getSkillProgress(skill('s1', 'p1'), [topic('t1', 's1', false)])).toBe(0);
    expect(getSkillProgress(skill('s1', 'p1'), [topic('t1', 's1', true)])).toBe(1);
  });
});

describe('getPlanProgress', () => {
  it('returns null when the plan has no skills (empty state, never 0%)', () => {
    const plan = { id: 'p1' };
    expect(getPlanProgress(plan, [], [])).toBeNull();
    // Skills belonging to another plan do not count.
    expect(getPlanProgress(plan, [skill('s2', 'p2', true)], [])).toBeNull();
  });

  it('returns 0 when the plan has skills and none are complete', () => {
    const plan = { id: 'p1' };
    const skills = [skill('s1', 'p1', false), skill('s2', 'p1', false)];
    expect(getPlanProgress(plan, skills, [])).toBe(0);
  });

  it('averages topic-less skills as a percentage', () => {
    const plan = { id: 'p1' };
    const skills = [skill('s1', 'p1', true), skill('s2', 'p1', false)];
    expect(getPlanProgress(plan, skills, [])).toBe(50);
  });

  it('averages detailed skills and rounds to a whole percentage', () => {
    const plan = { id: 'p1' };
    const skills = [skill('s1', 'p1'), skill('s2', 'p1'), skill('s3', 'p1')];
    const topics = [
      topic('t1', 's1', true),
      topic('t2', 's1', false),
      topic('t3', 's2', true),
      topic('t4', 's2', true),
      // s3 has no topics and is incomplete: 0
    ];
    // (0.5 + 1 + 0) / 3 = 0.5 exactly here; use another set for rounding below.
    expect(getPlanProgress(plan, skills, topics)).toBe(50);

    const topicsForRounding = [
      topic('t1', 's1', true),
      topic('t2', 's1', false),
      topic('t3', 's1', false),
      topic('t4', 's2', true),
    ];
    // (1/3 + 1 + 0) / 3 = 0.444... -> 44
    expect(getPlanProgress(plan, skills, topicsForRounding)).toBe(44);
  });

  it('ignores skills of other plans and topics of other skills', () => {
    const plan = { id: 'p1' };
    const skills = [skill('s1', 'p1', false), skill('s2', 'p2', true)];
    const topics = [topic('t1', 's1', true), topic('t2', 's2', true)];
    // Only s1 counts: 1/1 -> 100% even though s2's topic is complete.
    expect(getPlanProgress(plan, skills, topics)).toBe(100);
  });
});
