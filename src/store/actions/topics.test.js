/* Unit tests for topic actions: create, update, delete, ordering and toggling. */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../../storage/defaults.js';
import { findDanglingReferences } from '../../storage/integrity.js';
import { createPlan } from './plans.js';
import { createSkill, toggleSkillComplete } from './skills.js';
import {
  createTopic,
  deleteTopic,
  toggleTopicComplete,
  updateTopic,
} from './topics.js';

const NOW = '2026-12-27T10:00:00.000Z';
const LATER = '2026-12-28T11:30:00.000Z';
const ORIGINAL = '2025-06-15T12:00:00.000Z';

function makeDataWithSkill() {
  let data = createPlan(
    createDefaultData(),
    {
      title: 'Plan',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-27',
      targetDate: null,
    },
    NOW
  );
  const planId = data.plans[0].id;
  data = createSkill(data, planId, { title: 'Skill' });
  return data;
}

function withTopicCount(count) {
  let data = makeDataWithSkill();
  const skillId = data.skills[0].id;
  for (let index = 0; index < count; index += 1) {
    data = createTopic(data, skillId, { title: `Topic ${index + 1}` }, NOW);
  }
  return data;
}

describe('createTopic', () => {
  it('creates topics with order 0 then max + 1, trimmed title and no activity entry', () => {
    let data = makeDataWithSkill();
    const skillId = data.skills[0].id;
    const activityBefore = data.activity.length;

    data = createTopic(data, skillId, { title: '  First  ' }, NOW);
    data = createTopic(data, skillId, { title: 'Second' }, NOW);

    expect(data.topics).toHaveLength(2);
    expect(data.topics[0]).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        skillId,
        title: 'First',
        order: 0,
        completed: false,
        completedAt: null,
      })
    );
    expect(data.topics[1].order).toBe(1);
    expect(data.activity).toHaveLength(activityBefore);
    expect(findDanglingReferences(data)).toEqual([]);
  });

  it('keeps order values unchanged after a delete and uses max + 1 for the next topic', () => {
    let data = withTopicCount(3);
    const skillId = data.skills[0].id;
    data = deleteTopic(data, data.topics[1].id, NOW);

    expect(
      data.topics
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((topic) => [topic.title, topic.order])
    ).toEqual([
      ['Topic 1', 0],
      ['Topic 3', 2],
    ]);

    data = createTopic(data, skillId, { title: 'Topic 4' }, NOW);
    expect(data.topics.find((topic) => topic.title === 'Topic 4').order).toBe(3);
  });

  it('starts ordering at 0 per skill', () => {
    let data = makeDataWithSkill();
    const planId = data.plans[0].id;
    data = createSkill(data, planId, { title: 'Skill 2' });
    const [skillOne, skillTwo] = data.skills.map((skill) => skill.id);
    data = createTopic(data, skillOne, { title: 'A' }, NOW);
    data = createTopic(data, skillTwo, { title: 'B' }, NOW);

    expect(data.topics.find((topic) => topic.title === 'A').order).toBe(0);
    expect(data.topics.find((topic) => topic.title === 'B').order).toBe(0);
  });

  it('makes a complete skill incomplete when a topic is added', () => {
    // Topic-less complete skill.
    let simple = makeDataWithSkill();
    const simpleSkill = simple.skills[0].id;
    simple = toggleSkillComplete(simple, simpleSkill, LATER);
    expect(simple.skills[0].completed).toBe(true);
    const beforeAdd = simple.activity.length;

    const next = createTopic(simple, simpleSkill, { title: 'First topic' }, '2026-12-29T00:00:00.000Z');
    expect(next.skills[0].completed).toBe(false);
    expect(next.skills[0].completedAt).toBeNull();
    expect(next.topics[0].completed).toBe(false);
    expect(next.activity).toHaveLength(beforeAdd);

    // Skill with topics that is already complete.
    let detailed = withTopicCount(2);
    const detailedSkill = detailed.skills[0].id;
    const [topicOne, topicTwo] = detailed.topics.map((topic) => topic.id);
    detailed = toggleTopicComplete(detailed, topicOne, NOW);
    detailed = toggleTopicComplete(detailed, topicTwo, LATER);
    expect(detailed.skills[0].completed).toBe(true);
    const beforeSecondAdd = detailed.activity.length;

    const afterAdd = createTopic(detailed, detailedSkill, { title: 'New topic' }, '2026-12-29T00:00:00.000Z');
    expect(afterAdd.skills[0].completed).toBe(false);
    expect(afterAdd.skills[0].completedAt).toBeNull();
    expect(afterAdd.topics.filter((topic) => topic.skillId === detailedSkill)).toHaveLength(3);
    expect(afterAdd.topics.find((topic) => topic.id === topicOne).completed).toBe(true);
    expect(afterAdd.topics.find((topic) => topic.id === topicTwo).completed).toBe(true);
    expect(afterAdd.activity).toHaveLength(beforeSecondAdd);
  });

  it('leaves an already incomplete skill incomplete', () => {
    const data = makeDataWithSkill();
    const skillId = data.skills[0].id;
    const next = createTopic(data, skillId, { title: 'One' }, NOW);
    expect(next.skills[0].completed).toBe(false);
    expect(next.skills[0].completedAt).toBeNull();
  });

  it('rejects an empty title or a missing skill', () => {
    const data = makeDataWithSkill();
    const skillId = data.skills[0].id;
    const snapshot = JSON.stringify(data);
    expect(() => createTopic(data, skillId, { title: '   ' }, NOW)).toThrow();
    expect(() => createTopic(data, 'missing', { title: 'Topic' }, NOW)).toThrow('Skill not found.');
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});

describe('updateTopic', () => {
  it('updates the trimmed title without changing completion or activity', () => {
    let data = withTopicCount(1);
    const topicId = data.topics[0].id;
    const activityBefore = data.activity.length;

    const next = updateTopic(data, topicId, { title: '  Renamed  ' });
    expect(next.topics[0].title).toBe('Renamed');
    expect(next.topics[0].completed).toBe(false);
    expect(next.activity).toHaveLength(activityBefore);
    expect(data.topics[0].title).toBe('Topic 1');
  });

  it('rejects invalid input or a missing topic without changing data', () => {
    const data = withTopicCount(1);
    const topicId = data.topics[0].id;
    const snapshot = JSON.stringify(data);
    expect(() => updateTopic(data, topicId, { title: '   ' })).toThrow();
    expect(() => updateTopic(data, 'missing', { title: 'Nope' })).toThrow('Topic not found.');
    expect(JSON.stringify(data)).toBe(snapshot);
  });
});

describe('deleteTopic', () => {
  it('completes the skill when the deleted topic was the last incomplete one, without logging', () => {
    let data = withTopicCount(2);
    const [topicOne, topicTwo] = data.topics.map((topic) => topic.id);
    data = toggleTopicComplete(data, topicOne, NOW);
    expect(data.skills[0].completed).toBe(false);
    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    const snapshot = JSON.stringify(data);

    const next = deleteTopic(data, topicTwo, LATER);

    expect(JSON.stringify(data)).toBe(snapshot);
    expect(next.topics.map((topic) => topic.id)).toEqual([topicOne]);
    expect(next.skills[0].completed).toBe(true);
    expect(next.skills[0].completedAt).toBe(LATER);
    // Delete is never logged, even though this completes the skill.
    expect(next.activity).toEqual(activityBefore);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('leaves the skill incomplete when other incomplete topics remain', () => {
    let data = withTopicCount(3);
    const [topicOne, topicTwo] = data.topics.map((topic) => topic.id);
    data = toggleTopicComplete(data, topicOne, NOW);
    const next = deleteTopic(data, topicTwo, LATER);

    expect(next.topics).toHaveLength(2);
    expect(next.skills[0].completed).toBe(false);
    expect(next.skills[0].completedAt).toBeNull();
  });

  it('keeps a complete skill complete with its original completedAt when deleting an already-complete topic', () => {
    let data = withTopicCount(2);
    const [topicOne, topicTwo] = data.topics.map((topic) => topic.id);
    data = toggleTopicComplete(data, topicOne, NOW);
    data = toggleTopicComplete(data, topicTwo, LATER);
    expect(data.skills[0].completed).toBe(true);
    expect(data.skills[0].completedAt).toBe(LATER);
    const activityBefore = JSON.parse(JSON.stringify(data.activity));

    const next = deleteTopic(data, topicOne, '2026-12-29T00:00:00.000Z');
    expect(next.skills[0].completed).toBe(true);
    expect(next.skills[0].completedAt).toBe(LATER);
    expect(next.topics.map((topic) => topic.id)).toEqual([topicTwo]);
    expect(next.activity).toEqual(activityBefore);
  });

  it('preserves the skill state exactly when deleting its last remaining topic (case C)', () => {
    // Complete skill with one complete topic.
    let completeData = withTopicCount(1);
    const completeSkillId = completeData.skills[0].id;
    const onlyTopic = completeData.topics[0].id;
    const setTime = toggleTopicComplete(completeData, onlyTopic, ORIGINAL);
    expect(setTime.skills[0].completed).toBe(true);
    expect(setTime.skills[0].completedAt).toBe(ORIGINAL);

    const completeAfterDelete = deleteTopic(setTime, onlyTopic, LATER);
    expect(completeAfterDelete.topics).toHaveLength(0);
    expect(completeAfterDelete.skills[0].id).toBe(completeSkillId);
    expect(completeAfterDelete.skills[0].completed).toBe(true);
    expect(completeAfterDelete.skills[0].completedAt).toBe(ORIGINAL);

    // Incomplete skill with one incomplete topic.
    const incompleteData = withTopicCount(1);
    const incompleteTopic = incompleteData.topics[0].id;
    const incompleteAfterDelete = deleteTopic(incompleteData, incompleteTopic, LATER);
    expect(incompleteAfterDelete.topics).toHaveLength(0);
    expect(incompleteAfterDelete.skills[0].completed).toBe(false);
    expect(incompleteAfterDelete.skills[0].completedAt).toBeNull();
    expect(findDanglingReferences(incompleteAfterDelete)).toEqual([]);
  });

  it('throws for a missing topic', () => {
    expect(() => deleteTopic(withTopicCount(1), 'missing', NOW)).toThrow('Topic not found.');
  });
});

describe('toggleTopicComplete', () => {
  it('completes the skill when the last incomplete topic is completed and logs both events', () => {
    let data = withTopicCount(2);
    const skillId = data.skills[0].id;
    const [topicOne, topicTwo] = data.topics.map((topic) => topic.id);
    data = toggleTopicComplete(data, topicOne, NOW);
    const activityBeforeLast = data.activity.length;
    expect(data.skills[0].completed).toBe(false);

    const next = toggleTopicComplete(data, topicTwo, LATER);

    expect(next.skills[0].completed).toBe(true);
    expect(next.skills[0].completedAt).toBe(LATER);
    expect(next.topics.find((topic) => topic.id === topicTwo).completed).toBe(true);
    expect(next.topics.find((topic) => topic.id === topicTwo).completedAt).toBe(LATER);
    expect(next.topics.find((topic) => topic.id === topicOne).completedAt).toBe(NOW);

    const newEntries = next.activity.slice(activityBeforeLast);
    expect(newEntries.map((entry) => entry.type)).toEqual(['topic-completed', 'skill-completed']);
    expect(newEntries[0]).toEqual(
      expect.objectContaining({ entityId: topicTwo, label: 'Completed topic: Topic 2', timestamp: LATER })
    );
    expect(newEntries[1]).toEqual(
      expect.objectContaining({ entityId: skillId, label: 'Completed skill: Skill', timestamp: LATER })
    );
    expect(data.skills[0].completed).toBe(false);
  });

  it('completes one topic while the skill stays incomplete and logs only topic-completed', () => {
    let data = withTopicCount(2);
    const [topicOne] = data.topics.map((topic) => topic.id);
    const activityBefore = data.activity.length;

    const next = toggleTopicComplete(data, topicOne, LATER);

    expect(next.topics[0].completed).toBe(true);
    expect(next.topics[0].completedAt).toBe(LATER);
    expect(next.skills[0].completed).toBe(false);
    expect(next.skills[0].completedAt).toBeNull();
    expect(next.activity).toHaveLength(activityBefore + 1);
    expect(next.activity[next.activity.length - 1].type).toBe('topic-completed');
  });

  it('un-completes a topic on a complete skill, clears the skill state and logs nothing', () => {
    let data = withTopicCount(2);
    const [topicOne, topicTwo] = data.topics.map((topic) => topic.id);
    data = toggleTopicComplete(data, topicOne, NOW);
    data = toggleTopicComplete(data, topicTwo, LATER);
    expect(data.skills[0].completed).toBe(true);
    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    const snapshot = JSON.stringify(data);

    const next = toggleTopicComplete(data, topicOne, '2026-12-29T00:00:00.000Z');

    expect(JSON.stringify(data)).toBe(snapshot);
    expect(next.topics.find((topic) => topic.id === topicOne).completed).toBe(false);
    expect(next.topics.find((topic) => topic.id === topicOne).completedAt).toBeNull();
    expect(next.skills[0].completed).toBe(false);
    expect(next.skills[0].completedAt).toBeNull();
    expect(next.activity).toEqual(activityBefore);
  });

  it('un-completes a topic on an already incomplete skill without changing the skill or logging', () => {
    let data = withTopicCount(2);
    const [topicOne] = data.topics.map((topic) => topic.id);
    data = toggleTopicComplete(data, topicOne, NOW);
    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    expect(data.skills[0].completed).toBe(false);

    const next = toggleTopicComplete(data, topicOne, LATER);

    expect(next.topics[0].completed).toBe(false);
    expect(next.topics[0].completedAt).toBeNull();
    expect(next.skills[0].completed).toBe(false);
    expect(next.skills[0].completedAt).toBeNull();
    expect(next.activity).toEqual(activityBefore);
  });

  it('throws for a missing topic', () => {
    expect(() => toggleTopicComplete(withTopicCount(1), 'missing', NOW)).toThrow('Topic not found.');
  });
});
