/* Unit tests for syncSkillCompletion: one test for each transition row in the
   Phase 1 Step 3 tables, plus determinism and purity checks. */

import { describe, expect, it } from 'vitest';
import { syncSkillCompletion } from './skillCompletion.js';

const NOW = '2001-01-01T00:00:00.000Z';
const ORIGINAL = '2025-06-15T12:00:00.000Z';

function makeSkill(overrides = {}) {
  return {
    id: 'skill-1',
    planId: 'plan-1',
    title: 'Skill',
    description: '',
    order: 0,
    completed: false,
    completedAt: null,
    targetDate: null,
    ...overrides,
  };
}

function makeTopic(id, completed = false, completedAt = null, order = 0) {
  return {
    id,
    skillId: 'skill-1',
    title: `Topic ${id}`,
    order,
    completed,
    completedAt,
  };
}

describe('case A: skill with zero topics (simple tracking)', () => {
  it('toggles an incomplete skill to complete with completedAt = now', () => {
    const result = syncSkillCompletion(makeSkill(), [], NOW, 'toggle-skill');
    expect(result.skill.completed).toBe(true);
    expect(result.skill.completedAt).toBe(NOW);
    expect(result.topics).toEqual([]);
  });

  it('toggles a complete skill to incomplete and clears completedAt', () => {
    const skill = makeSkill({ completed: true, completedAt: ORIGINAL });
    const result = syncSkillCompletion(skill, [], NOW, 'toggle-skill');
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
  });
});

describe('case B: skill with one or more topics (detailed tracking)', () => {
  it('createTopic on a complete skill makes it incomplete with cleared completedAt', () => {
    const skill = makeSkill({ completed: true, completedAt: ORIGINAL });
    const topics = [makeTopic('t1', true, ORIGINAL, 0), makeTopic('t2', false, null, 1)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
    expect(result.topics[0].completedAt).toBe(ORIGINAL);
    expect(result.topics[1].completed).toBe(false);
  });

  it('createTopic on an already incomplete skill leaves it incomplete', () => {
    const skill = makeSkill();
    const topics = [makeTopic('t1', false, null, 0)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
  });

  it('completing the last remaining incomplete topic completes the skill with now', () => {
    const skill = makeSkill();
    const topics = [makeTopic('t1', true, ORIGINAL, 0), makeTopic('t2', true, NOW, 1)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(true);
    expect(result.skill.completedAt).toBe(NOW);
    expect(result.topics[0].completedAt).toBe(ORIGINAL);
  });

  it('completing a topic while others remain incomplete leaves the skill unchanged', () => {
    const skill = makeSkill();
    const topics = [makeTopic('t1', true, NOW, 0), makeTopic('t2', false, null, 1)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
  });

  it('un-completing a topic on a complete skill makes it incomplete and clears completedAt', () => {
    const skill = makeSkill({ completed: true, completedAt: ORIGINAL });
    const topics = [makeTopic('t1', false, null, 0), makeTopic('t2', true, ORIGINAL, 1)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
  });

  it('un-completing a topic on an already incomplete skill leaves it unchanged', () => {
    const skill = makeSkill();
    const topics = [makeTopic('t1', false, null, 0), makeTopic('t2', true, ORIGINAL, 1)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
  });

  it('ticking an incomplete skill marks all topics complete and records now only for new completions', () => {
    const skill = makeSkill();
    const topics = [
      makeTopic('t1', true, ORIGINAL, 0),
      makeTopic('t2', false, null, 1),
      makeTopic('t3', false, null, 2),
    ];
    const result = syncSkillCompletion(skill, topics, NOW, 'toggle-skill');
    expect(result.skill.completed).toBe(true);
    expect(result.skill.completedAt).toBe(NOW);
    expect(result.topics.every((topic) => topic.completed)).toBe(true);
    expect(result.topics[0].completedAt).toBe(ORIGINAL);
    expect(result.topics[1].completedAt).toBe(NOW);
    expect(result.topics[2].completedAt).toBe(NOW);
  });

  it('unticking a complete skill marks all topics incomplete and clears their completedAt', () => {
    const skill = makeSkill({ completed: true, completedAt: ORIGINAL });
    const topics = [makeTopic('t1', true, ORIGINAL, 0), makeTopic('t2', true, NOW, 1)];
    const result = syncSkillCompletion(skill, topics, NOW, 'toggle-skill');
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
    expect(result.topics.every((topic) => !topic.completed)).toBe(true);
    expect(result.topics.every((topic) => topic.completedAt === null)).toBe(true);
  });

  it('deleting the last incomplete topic completes the skill with now', () => {
    const skill = makeSkill();
    // t1 is the only remaining topic after deleting the last incomplete one.
    const topics = [makeTopic('t1', true, ORIGINAL, 0)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(true);
    expect(result.skill.completedAt).toBe(NOW);
  });

  it('deleting an incomplete topic while other incomplete topics remain leaves the skill unchanged', () => {
    const skill = makeSkill();
    const topics = [makeTopic('t1', false, null, 0), makeTopic('t2', true, ORIGINAL, 1)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
  });

  it('deleting an already-complete topic re-evaluates and keeps the skill complete with its original completedAt', () => {
    const skill = makeSkill({ completed: true, completedAt: ORIGINAL });
    const topics = [makeTopic('t1', true, ORIGINAL, 0), makeTopic('t2', true, ORIGINAL, 1)];
    const result = syncSkillCompletion(skill, topics, NOW);
    expect(result.skill.completed).toBe(true);
    expect(result.skill.completedAt).toBe(ORIGINAL);
  });
});

describe('case C: deleting the skill’s last remaining topic', () => {
  it('preserves a complete skill state exactly', () => {
    const skill = makeSkill({ completed: true, completedAt: ORIGINAL });
    const result = syncSkillCompletion(skill, [], NOW);
    expect(result.skill.completed).toBe(true);
    expect(result.skill.completedAt).toBe(ORIGINAL);
    expect(result.topics).toEqual([]);
  });

  it('preserves an incomplete skill state exactly', () => {
    const skill = makeSkill({ completed: false, completedAt: null });
    const result = syncSkillCompletion(skill, [], NOW);
    expect(result.skill.completed).toBe(false);
    expect(result.skill.completedAt).toBeNull();
    expect(result.topics).toEqual([]);
  });
});

describe('determinism and purity', () => {
  it('returns byte-identical output for the same inputs and now, and never mutates inputs', () => {
    const skill = Object.freeze(makeSkill({ id: 'skill-det' }));
    const topics = Object.freeze([
      Object.freeze(makeTopic('t1', true, ORIGINAL, 0)),
      Object.freeze(makeTopic('t2', false, null, 1)),
    ]);

    const first = syncSkillCompletion(skill, topics, NOW, 'toggle-skill');
    const second = syncSkillCompletion(skill, topics, NOW, 'toggle-skill');

    expect(JSON.stringify(first)).toBe(JSON.stringify(second));
    expect(first.topics[1].completedAt).toBe(NOW);
    expect(skill.completed).toBe(false);
    expect(topics[1].completed).toBe(false);
  });
});
