/* Unit tests for plan actions: create, update, delete, roadmap copy and logging. */

import { describe, expect, it } from 'vitest';
import { ROADMAPS } from '../../data/roadmaps.js';
import { getTodayString } from '../../lib/dates.js';
import { getPlanProgress } from '../../lib/selectors.js';
import { createDefaultData } from '../../storage/defaults.js';
import { findDanglingReferences } from '../../storage/integrity.js';
import { createTopic, toggleTopicComplete } from './topics.js';
import { createPlan, createPlanFromRoadmap, deletePlan, updatePlan } from './plans.js';
import { createSkill, deleteSkill, toggleSkillComplete } from './skills.js';

const NOW = '2026-12-27T10:00:00.000Z';
const LATER = '2026-12-28T11:30:00.000Z';

const PLAN_INPUT = {
  title: 'Learn React',
  description: 'Frontend fundamentals',
  category: 'Frontend',
  startDate: '2026-12-27',
  targetDate: '2027-01-20',
};

function makePlanData(overrides = {}, now = NOW) {
  return createPlan(createDefaultData(), { ...PLAN_INPUT, ...overrides }, now);
}

describe('createPlan', () => {
  it('creates an active plan with timestamps, trimmed fields and one plan-created entry', () => {
    const original = createDefaultData();
    const next = createPlan(
      original,
      { ...PLAN_INPUT, title: '  Learn React  ', category: '  Frontend  ', targetDate: '' },
      NOW
    );

    expect(original.plans).toHaveLength(0);
    expect(original.activity).toHaveLength(0);
    expect(next.plans).toHaveLength(1);

    const plan = next.plans[0];
    expect(plan.id).toEqual(expect.any(String));
    expect(plan.title).toBe('Learn React');
    expect(plan.category).toBe('Frontend');
    expect(plan.description).toBe('Frontend fundamentals');
    expect(plan.startDate).toBe('2026-12-27');
    expect(plan.targetDate).toBeNull();
    expect(plan.status).toBe('active');
    expect(plan.sourceRoadmapId).toBeNull();
    expect(plan.createdAt).toBe(NOW);
    expect(plan.updatedAt).toBe(NOW);

    expect(next.activity).toHaveLength(1);
    expect(next.activity[0]).toEqual(
      expect.objectContaining({
        type: 'plan-created',
        entityType: 'plan',
        entityId: plan.id,
        label: 'Created plan: Learn React',
        timestamp: NOW,
      })
    );
  });

  it('rejects invalid input without returning data', () => {
    const data = createDefaultData();
    expect(() => createPlan(data, { ...PLAN_INPUT, title: '   ' }, NOW)).toThrow();
    expect(() => createPlan(data, { ...PLAN_INPUT, category: '' }, NOW)).toThrow();
    expect(() => createPlan(data, { ...PLAN_INPUT, startDate: '2026-13-01' }, NOW)).toThrow();
    expect(() => createPlan(data, { ...PLAN_INPUT, targetDate: '2026-12-26' }, NOW)).toThrow();
    expect(data.plans).toHaveLength(0);
    expect(data.activity).toHaveLength(0);
  });

  it('accepts a target date equal to the start date and across a year boundary', () => {
    expect(makePlanData({ targetDate: '2026-12-27' }).plans[0].targetDate).toBe('2026-12-27');
    expect(
      makePlanData({ startDate: '2026-12-31', targetDate: '2027-01-01' }).plans[0].targetDate
    ).toBe('2027-01-01');
  });
});

describe('updatePlan', () => {
  it('updates fields and updatedAt without changing createdAt or adding activity', () => {
    const data = makePlanData();
    const plan = data.plans[0];

    const next = updatePlan(
      data,
      plan.id,
      { title: 'Learn React deeply', category: 'Web', targetDate: '2027-02-01' },
      LATER
    );

    const updated = next.plans[0];
    expect(updated.title).toBe('Learn React deeply');
    expect(updated.category).toBe('Web');
    expect(updated.targetDate).toBe('2027-02-01');
    expect(updated.createdAt).toBe(NOW);
    expect(updated.updatedAt).toBe(LATER);
    expect(updated.sourceRoadmapId).toBeNull();
    expect(next.activity).toHaveLength(1);
    expect(data.plans[0].title).toBe('Learn React');
  });

  it('lets the user set status to completed and back to active manually', () => {
    const data = makePlanData();
    const planId = data.plans[0].id;

    const completed = updatePlan(data, planId, { status: 'completed' }, LATER);
    expect(completed.plans[0].status).toBe('completed');

    const reopened = updatePlan(completed, planId, { status: 'active' }, LATER);
    expect(reopened.plans[0].status).toBe('active');
    expect(reopened.activity).toHaveLength(1);
  });

  it('never changes plan status automatically when all skills are completed', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Skill A' });
    const skillId = data.skills[0].id;

    data = toggleSkillComplete(data, skillId, LATER);

    expect(data.skills[0].completed).toBe(true);
    expect(data.plans[0].status).toBe('active');
    expect(getPlanProgress(data.plans[0], data.skills, data.topics)).toBe(100);
  });

  it('allows manual plan status and calculated progress to disagree', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Half done' });
    const skillId = data.skills[0].id;
    data = createTopic(data, skillId, { title: 'One' }, NOW);
    data = createTopic(data, skillId, { title: 'Two' }, NOW);
    const topicOne = data.topics[0].id;
    data = toggleTopicComplete(data, topicOne, LATER);

    // 50% progress but manually marked completed.
    const completedAtHalf = updatePlan(data, planId, { status: 'completed' }, LATER);
    expect(getPlanProgress(completedAtHalf.plans[0], completedAtHalf.skills, completedAtHalf.topics)).toBe(50);
    expect(completedAtHalf.plans[0].status).toBe('completed');

    // 100% progress and still active.
    const remainingTopic = completedAtHalf.topics[1].id;
    const allDone = toggleTopicComplete(completedAtHalf, remainingTopic, LATER);
    expect(getPlanProgress(allDone.plans[0], allDone.skills, allDone.topics)).toBe(100);
    expect(allDone.plans[0].status).toBe('completed');
    const reopened = updatePlan(allDone, planId, { status: 'active' }, LATER);
    expect(reopened.plans[0].status).toBe('active');
    expect(getPlanProgress(reopened.plans[0], reopened.skills, reopened.topics)).toBe(100);
  });

  it('validates the whole resulting plan and leaves stored data unchanged on rejection', () => {
    const data = makePlanData();
    const planId = data.plans[0].id;
    const snapshot = JSON.stringify(data);

    // Changing only startDate to after the untouched existing targetDate is rejected.
    expect(() => updatePlan(data, planId, { startDate: '2027-02-01' }, LATER)).toThrow();
    expect(JSON.stringify(data)).toBe(snapshot);

    expect(() => updatePlan(data, planId, { title: '   ' }, LATER)).toThrow();
    expect(() => updatePlan(data, planId, { targetDate: '2026-12-26' }, LATER)).toThrow();
    expect(() => updatePlan(data, planId, { status: 'archived' }, LATER)).toThrow();
    expect(JSON.stringify(data)).toBe(snapshot);
    expect(data.plans[0].updatedAt).toBe(NOW);
  });

  it('rejects target date one day before start but accepts the same day', () => {
    const data = makePlanData({ startDate: '2026-12-27', targetDate: null });
    const planId = data.plans[0].id;
    expect(() => updatePlan(data, planId, { targetDate: '2026-12-26' }, LATER)).toThrow();
    expect(updatePlan(data, planId, { targetDate: '2026-12-27' }, LATER).plans[0].targetDate).toBe(
      '2026-12-27'
    );
  });

  it('throws for a missing plan', () => {
    const data = makePlanData();
    expect(() => updatePlan(data, 'missing', { title: 'Nope' }, LATER)).toThrow('Plan not found.');
  });
});

describe('deletePlan', () => {
  it('removes the plan, its skills and topics, leaving other plans and activity untouched', () => {
    let data = makePlanData();
    const planOne = data.plans[0].id;
    data = createPlan(
      data,
      { ...PLAN_INPUT, title: 'Keep this plan', category: 'Backend' },
      NOW
    );
    const planTwo = data.plans[1].id;

    data = createSkill(data, planOne, { title: 'Skill A' });
    data = createSkill(data, planOne, { title: 'Skill B' });
    data = createSkill(data, planTwo, { title: 'Keep skill' });
    const [skillA, skillB, keepSkill] = data.skills.map((skill) => skill.id);
    data = createTopic(data, skillA, { title: 'Topic A' }, NOW);
    data = createTopic(data, skillB, { title: 'Topic B' }, NOW);
    data = createTopic(data, keepSkill, { title: 'Keep topic' }, NOW);

    // Log some activity tied to the plan being deleted.
    const topicA = data.topics[0].id;
    data = toggleTopicComplete(data, topicA, LATER);
    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    expect(activityBefore.length).toBeGreaterThan(1);
    const snapshot = JSON.stringify(data);

    const next = deletePlan(data, planOne);

    expect(JSON.stringify(data)).toBe(snapshot);
    expect(next.plans.map((plan) => plan.id)).toEqual([planTwo]);
    expect(next.skills.map((skill) => skill.id)).toEqual([keepSkill]);
    expect(next.topics.map((topic) => topic.title)).toEqual(['Keep topic']);
    // Activity entries referring to the deleted plan/skill/topic are kept unchanged.
    expect(next.activity).toEqual(activityBefore);
    expect(next.activity).toHaveLength(activityBefore.length);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('deletes a plan with no skills', () => {
    const data = makePlanData();
    const next = deletePlan(data, data.plans[0].id);
    expect(next.plans).toHaveLength(0);
    expect(next.activity).toHaveLength(1);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('throws for a missing plan', () => {
    expect(() => deletePlan(makePlanData(), 'missing')).toThrow('Plan not found.');
  });
});

describe('createPlanFromRoadmap', () => {
  it('deep-copies the roadmap with new ids, all incomplete and settled defaults', () => {
    const roadmap = ROADMAPS[0];
    const totalTopics = roadmap.skills.reduce((sum, skill) => sum + skill.topics.length, 0);
    const next = createPlanFromRoadmap(createDefaultData(), roadmap, NOW);

    expect(next.plans).toHaveLength(1);
    const plan = next.plans[0];
    expect(plan.title).toBe(roadmap.title);
    expect(plan.description).toBe(roadmap.description);
    expect(plan.category).toBe(roadmap.category);
    expect(plan.startDate).toBe(getTodayString(new Date(NOW)));
    expect(plan.targetDate).toBeNull();
    expect(plan.status).toBe('active');
    expect(plan.sourceRoadmapId).toBe(roadmap.id);
    expect(plan.createdAt).toBe(NOW);
    expect(plan.updatedAt).toBe(NOW);

    expect(next.skills).toHaveLength(roadmap.skills.length);
    next.skills.forEach((skill, index) => {
      expect(skill.id).toEqual(expect.any(String));
      expect(skill.planId).toBe(plan.id);
      expect(skill.title).toBe(roadmap.skills[index].title);
      expect(skill.description).toBe('');
      expect(skill.order).toBe(index);
      expect(skill.completed).toBe(false);
      expect(skill.completedAt).toBeNull();
      expect(skill.targetDate).toBeNull();
    });
    expect(new Set(next.skills.map((skill) => skill.id)).size).toBe(next.skills.length);

    expect(next.topics).toHaveLength(totalTopics);
    const skillByTitle = new Map(next.skills.map((skill) => [skill.title, skill]));
    roadmap.skills.forEach((roadmapSkill) => {
      const copiedSkill = skillByTitle.get(roadmapSkill.title);
      const copiedTopics = next.topics
        .filter((topic) => topic.skillId === copiedSkill.id)
        .sort((a, b) => a.order - b.order);
      expect(copiedTopics.map((topic) => topic.title)).toEqual(roadmapSkill.topics);
      copiedTopics.forEach((topic, index) => {
        expect(topic.id).toEqual(expect.any(String));
        expect(topic.order).toBe(index);
        expect(topic.completed).toBe(false);
        expect(topic.completedAt).toBeNull();
      });
    });
    expect(new Set(next.topics.map((topic) => topic.id)).size).toBe(next.topics.length);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('logs exactly one plan-created entry and no skill/topic completion entries', () => {
    const next = createPlanFromRoadmap(createDefaultData(), ROADMAPS[1], NOW);
    expect(next.activity).toHaveLength(1);
    expect(next.activity[0]).toEqual(
      expect.objectContaining({
        type: 'plan-created',
        entityType: 'plan',
        entityId: next.plans[0].id,
        label: 'Created plan from roadmap: Backend Development',
        timestamp: NOW,
      })
    );
    expect(next.activity.some((entry) => entry.type === 'skill-completed')).toBe(false);
    expect(next.activity.some((entry) => entry.type === 'topic-completed')).toBe(false);
  });

  it('never mutates the original roadmap when the resulting plan is edited', () => {
    const roadmap = ROADMAPS[0];
    const snapshot = JSON.stringify(roadmap);

    let next = createPlanFromRoadmap(createDefaultData(), roadmap, NOW);
    const plan = next.plans[0];
    const skill = next.skills[0];
    const topic = next.topics.find((item) => item.skillId === skill.id);

    next = updatePlan(next, plan.id, { title: 'My custom title', category: 'Custom' }, LATER);
    next = createSkill(next, plan.id, { title: 'My own skill' });
    next = createTopic(next, skill.id, { title: 'My own topic' }, LATER);
    next = toggleTopicComplete(next, topic.id, LATER);
    next = toggleSkillComplete(next, skill.id, LATER);
    next = deleteSkill(next, next.skills[1].id);

    expect(JSON.stringify(roadmap)).toBe(snapshot);
    // Stored data in the copied plan keeps its new ids after editing.
    expect(next.plans[0].sourceRoadmapId).toBe(roadmap.id);
  });

  it('creates independent copies when the same roadmap is added twice', () => {
    let data = createPlanFromRoadmap(createDefaultData(), ROADMAPS[2], NOW);
    data = createPlanFromRoadmap(data, ROADMAPS[2], LATER);

    expect(data.plans).toHaveLength(2);
    expect(data.plans[0].id).not.toBe(data.plans[1].id);
    expect(data.skills).toHaveLength(ROADMAPS[2].skills.length * 2);
    expect(data.topics).toHaveLength(
      ROADMAPS[2].skills.reduce((sum, skill) => sum + skill.topics.length, 0) * 2
    );
    expect(new Set(data.skills.map((skill) => skill.id)).size).toBe(data.skills.length);
    expect(new Set(data.topics.map((topic) => topic.id)).size).toBe(data.topics.length);
    expect(data.activity.filter((entry) => entry.type === 'plan-created')).toHaveLength(2);
  });
});
