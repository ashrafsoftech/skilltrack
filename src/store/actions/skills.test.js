/* Unit tests for skill actions: create, update, delete, ordering and toggling. */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../../storage/defaults.js';
import { findDanglingReferences } from '../../storage/integrity.js';
import { createPlan } from './plans.js';
import { createSkill, deleteSkill, toggleSkillComplete, updateSkill } from './skills.js';
import { createTopic, toggleTopicComplete } from './topics.js';

const NOW = '2026-12-27T10:00:00.000Z';
const LATER = '2026-12-28T11:30:00.000Z';

function makePlanData(title = 'Plan') {
  return createPlan(
    createDefaultData(),
    {
      title,
      description: '',
      category: 'Frontend',
      startDate: '2026-12-27',
      targetDate: null,
    },
    NOW
  );
}

describe('createSkill', () => {
  it('adds a new incomplete skill with trimmed fields and the next sibling order', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    const activityBefore = data.activity.length;

    data = createSkill(data, planId, {
      title: '  Components  ',
      description: 'Building blocks',
      targetDate: '2027-02-01',
    });
    data = createSkill(data, planId, { title: 'State' });

    expect(data.skills).toHaveLength(2);
    expect(data.skills[0]).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        planId,
        title: 'Components',
        description: 'Building blocks',
        order: 0,
        completed: false,
        completedAt: null,
        targetDate: '2027-02-01',
      })
    );
    expect(data.skills[1].order).toBe(1);
    expect(data.skills[1].targetDate).toBeNull();
    expect(data.activity).toHaveLength(activityBefore);
    expect(findDanglingReferences(data)).toEqual([]);
  });

  it('starts ordering at 0 for each plan and gives new skills max(existing order) + 1 after gaps', () => {
    let data = makePlanData('Plan one');
    data = createPlan(
      data,
      { title: 'Plan two', description: '', category: 'Backend', startDate: '2026-12-27', targetDate: null },
      NOW
    );
    const planOne = data.plans[0].id;
    const planTwo = data.plans[1].id;

    data = createSkill(data, planOne, { title: 'A' });
    data = createSkill(data, planOne, { title: 'B' });
    data = createSkill(data, planOne, { title: 'C' });
    data = createSkill(data, planTwo, { title: 'Other' });

    expect(data.skills.filter((skill) => skill.planId === planOne).map((skill) => skill.order)).toEqual([
      0, 1, 2,
    ]);
    expect(data.skills.find((skill) => skill.planId === planTwo).order).toBe(0);

    const skillB = data.skills.find((s) => s.title === 'B').id;
    data = deleteSkill(data, skillB);
    // Remaining order values are not renumbered.
    expect(
      data.skills
        .filter((s) => s.planId === planOne)
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((s) => [s.title, s.order])
    ).toEqual([
      ['A', 0],
      ['C', 2],
    ]);

    data = createSkill(data, planOne, { title: 'D' });
    expect(data.skills.find((s) => s.title === 'D').order).toBe(3);
  });

  it('rejects invalid input or a missing plan without changing data', () => {
    const data = makePlanData();
    const planId = data.plans[0].id;
    const snapshot = JSON.stringify(data);
    expect(() => createSkill(data, planId, { title: '   ' })).toThrow();
    expect(() => createSkill(data, planId, { title: 'Skill', targetDate: '2027-13-01' })).toThrow();
    expect(() => createSkill(data, 'missing-plan', { title: 'Skill' })).toThrow('Plan not found.');
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});

describe('updateSkill', () => {
  it('updates editable fields, trims the title and ignores completion fields', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Old', description: 'Old description' });
    const skillId = data.skills[0].id;
    const activityBefore = data.activity.length;

    const next = updateSkill(data, skillId, {
      title: '  New title  ',
      description: 'New description',
      targetDate: '2027-03-01',
      completed: true,
      completedAt: LATER,
    });

    expect(next.skills[0]).toEqual(
      expect.objectContaining({
        title: 'New title',
        description: 'New description',
        targetDate: '2027-03-01',
        completed: false,
        completedAt: null,
        order: 0,
      })
    );
    expect(next.activity).toHaveLength(activityBefore);
    expect(data.skills[0].title).toBe('Old');
  });

  it('rejects invalid changes without changing stored data', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Skill' });
    const skillId = data.skills[0].id;
    const snapshot = JSON.stringify(data);

    expect(() => updateSkill(data, skillId, { title: '   ' })).toThrow();
    expect(() => updateSkill(data, skillId, { targetDate: '2027-02-30' })).toThrow();
    expect(() => updateSkill(data, 'missing', { title: 'Nope' })).toThrow('Skill not found.');
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});

describe('deleteSkill', () => {
  it('removes the skill and its topics, keeps other skills/topics and activity unchanged', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Delete me' });
    data = createSkill(data, planId, { title: 'Keep me' });
    const [deleteId, keepId] = data.skills.map((skill) => skill.id);
    data = createTopic(data, deleteId, { title: 'Gone topic' }, NOW);
    data = createTopic(data, keepId, { title: 'Kept topic' }, NOW);
    const goneTopic = data.topics.find((topic) => topic.skillId === deleteId).id;
    data = toggleTopicComplete(data, goneTopic, LATER);

    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    const snapshot = JSON.stringify(data);

    const next = deleteSkill(data, deleteId);

    expect(JSON.stringify(data)).toBe(snapshot);
    expect(next.skills.map((skill) => skill.id)).toEqual([keepId]);
    expect(next.topics.map((topic) => topic.title)).toEqual(['Kept topic']);
    expect(next.activity).toEqual(activityBefore);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('throws for a missing skill', () => {
    expect(() => deleteSkill(makePlanData(), 'missing')).toThrow('Skill not found.');
  });
});

describe('toggleSkillComplete', () => {
  it('toggles a topic-less skill and logs only the completion transition', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Simple skill' });
    const skillId = data.skills[0].id;
    const baseline = data.activity.length;

    const completed = toggleSkillComplete(data, skillId, LATER);
    expect(completed.skills[0].completed).toBe(true);
    expect(completed.skills[0].completedAt).toBe(LATER);
    expect(completed.activity).toHaveLength(baseline + 1);
    expect(completed.activity[completed.activity.length - 1]).toEqual(
      expect.objectContaining({
        type: 'skill-completed',
        entityType: 'skill',
        entityId: skillId,
        label: 'Completed skill: Simple skill',
        timestamp: LATER,
      })
    );

    const uncompleted = toggleSkillComplete(completed, skillId, '2026-12-29T00:00:00.000Z');
    expect(uncompleted.skills[0].completed).toBe(false);
    expect(uncompleted.skills[0].completedAt).toBeNull();
    expect(uncompleted.activity).toHaveLength(baseline + 1);
    expect(data.skills[0].completed).toBe(false);
  });

  it('bulk-completes all topics when ticking an incomplete skill with topics', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Detailed skill' });
    const skillId = data.skills[0].id;
    data = createTopic(data, skillId, { title: 'One' }, NOW);
    data = createTopic(data, skillId, { title: 'Two' }, NOW);
    const [topicOne, topicTwo] = data.topics.map((topic) => topic.id);

    // Complete topic one first so it has an earlier completedAt.
    data = toggleTopicComplete(data, topicOne, NOW);
    const activityBeforeBulk = data.activity.length;

    const next = toggleSkillComplete(data, skillId, LATER);

    expect(next.skills[0].completed).toBe(true);
    expect(next.skills[0].completedAt).toBe(LATER);
    const updatedOne = next.topics.find((topic) => topic.id === topicOne);
    const updatedTwo = next.topics.find((topic) => topic.id === topicTwo);
    expect(updatedOne.completed).toBe(true);
    expect(updatedOne.completedAt).toBe(NOW);
    expect(updatedTwo.completed).toBe(true);
    expect(updatedTwo.completedAt).toBe(LATER);

    // Only the newly completed topic and the skill completion are logged.
    const newEntries = next.activity.slice(activityBeforeBulk);
    expect(newEntries.map((entry) => entry.type)).toEqual(['topic-completed', 'skill-completed']);
    expect(newEntries[0].label).toBe('Completed topic: Two');
    expect(newEntries[1].label).toBe('Completed skill: Detailed skill');
  });

  it('bulk-uncompletes all topics when unticking a complete skill without logging', () => {
    let data = makePlanData();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Detailed skill' });
    const skillId = data.skills[0].id;
    data = createTopic(data, skillId, { title: 'One' }, NOW);
    data = createTopic(data, skillId, { title: 'Two' }, NOW);
    data = toggleSkillComplete(data, skillId, LATER);
    const activityBeforeUntick = data.activity.length;
    const snapshot = JSON.stringify(data);

    const next = toggleSkillComplete(data, skillId, '2026-12-29T00:00:00.000Z');

    expect(JSON.stringify(data)).toBe(snapshot);
    expect(next.skills[0].completed).toBe(false);
    expect(next.skills[0].completedAt).toBeNull();
    expect(next.topics.every((topic) => topic.completed === false)).toBe(true);
    expect(next.topics.every((topic) => topic.completedAt === null)).toBe(true);
    expect(next.activity).toHaveLength(activityBeforeUntick);
  });

  it('throws for a missing skill', () => {
    expect(() => toggleSkillComplete(makePlanData(), 'missing', NOW)).toThrow('Skill not found.');
  });
});
