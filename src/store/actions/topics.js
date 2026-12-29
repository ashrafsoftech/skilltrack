/* Pure topic actions: create, update, delete and toggle completion.
   Every change re-runs syncSkillCompletion so the skill's stored completion stays
   consistent with its topics. */

import { createId } from '../../lib/ids.js';
import { syncSkillCompletion } from '../../lib/skillCompletion.js';
import { assertNoDanglingReferences } from '../../storage/integrity.js';
import { topicInputSchema } from '../../storage/schema.js';
import { definedChanges } from './actionUtils.js';
import { ACTIVITY_TYPES, logActivity } from './activity.js';

function replaceSkillTopics(data, skillId, updatedSkill, resultTopics, newTopic = null) {
  const topicById = new Map(resultTopics.map((topic) => [topic.id, topic]));
  const nextTopics = data.topics.map((topic) =>
    topic.skillId === skillId ? (topicById.get(topic.id) ?? topic) : topic
  );
  if (newTopic) {
    nextTopics.push(topicById.get(newTopic.id) ?? newTopic);
  }
  return {
    ...data,
    skills: data.skills.map((skill) => (skill.id === skillId ? updatedSkill : skill)),
    topics: nextTopics,
  };
}

export function createTopic(data, skillId, input, now = new Date().toISOString()) {
  const skill = data.skills.find((item) => item.id === skillId);
  if (!skill) {
    throw new Error('Skill not found.');
  }

  const parsed = topicInputSchema.parse(input);
  const siblings = data.topics.filter((topic) => topic.skillId === skillId);
  const nextOrder =
    siblings.length === 0 ? 0 : Math.max(...siblings.map((topic) => topic.order)) + 1;

  const newTopic = {
    id: createId(),
    skillId,
    title: parsed.title,
    order: nextOrder,
    completed: false,
    completedAt: null,
  };

  // Adding a topic to a complete skill makes the skill incomplete again.
  const result = syncSkillCompletion(skill, [...siblings, newTopic], now, 'sync');
  const nextData = replaceSkillTopics(data, skillId, result.skill, result.topics, newTopic);
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function updateTopic(data, topicId, changes) {
  const current = data.topics.find((topic) => topic.id === topicId);
  if (!current) {
    throw new Error('Topic not found.');
  }

  const combined = { ...current, ...definedChanges(changes) };
  const validated = topicInputSchema.parse(combined);
  const updated = { ...current, title: validated.title };

  const nextData = {
    ...data,
    topics: data.topics.map((topic) => (topic.id === topicId ? updated : topic)),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function deleteTopic(data, topicId, now = new Date().toISOString()) {
  const topic = data.topics.find((item) => item.id === topicId);
  if (!topic) {
    throw new Error('Topic not found.');
  }

  const skill = data.skills.find((item) => item.id === topic.skillId);
  const dataWithoutTopic = { ...data, topics: data.topics.filter((item) => item.id !== topicId) };

  if (!skill) {
    assertNoDanglingReferences(dataWithoutTopic);
    return dataWithoutTopic;
  }

  const remainingTopics = dataWithoutTopic.topics.filter((item) => item.skillId === skill.id);
  // With no topics left, syncSkillCompletion keeps the skill's current state (case C).
  const result = syncSkillCompletion(skill, remainingTopics, now, 'sync');
  const nextData = replaceSkillTopics(dataWithoutTopic, skill.id, result.skill, result.topics);

  // Phase 2 cascade: resources linked to this topic are removed; tasks keep
  // their other links and only topicId is cleared. Activity is unchanged.
  const cascadedData = {
    ...nextData,
    resources: nextData.resources.filter((resource) => resource.topicId !== topicId),
    tasks: nextData.tasks.map((task) =>
      task.topicId === topicId ? { ...task, topicId: null } : task
    ),
  };
  // Delete is never logged, even when it leaves the skill complete.
  assertNoDanglingReferences(cascadedData);
  return cascadedData;
}

export function toggleTopicComplete(data, topicId, now = new Date().toISOString()) {
  const topic = data.topics.find((item) => item.id === topicId);
  if (!topic) {
    throw new Error('Topic not found.');
  }

  const skill = data.skills.find((item) => item.id === topic.skillId);
  if (!skill) {
    throw new Error('Skill not found for topic.');
  }

  const nextCompleted = !topic.completed;
  const toggledTopic = {
    ...topic,
    completed: nextCompleted,
    completedAt: nextCompleted ? now : null,
  };

  const topicsForSkill = data.topics
    .filter((item) => item.skillId === skill.id)
    .map((item) => (item.id === topicId ? toggledTopic : { ...item }));

  const result = syncSkillCompletion(skill, topicsForSkill, now, 'sync');
  let nextData = replaceSkillTopics(data, skill.id, result.skill, result.topics);

  if (nextCompleted) {
    nextData = logActivity(
      nextData,
      {
        type: ACTIVITY_TYPES.TOPIC_COMPLETED,
        entityType: 'topic',
        entityId: topic.id,
        label: `Completed topic: ${topic.title}`,
      },
      now
    );
  }
  if (!skill.completed && result.skill.completed) {
    nextData = logActivity(
      nextData,
      {
        type: ACTIVITY_TYPES.SKILL_COMPLETED,
        entityType: 'skill',
        entityId: skill.id,
        label: `Completed skill: ${skill.title}`,
      },
      now
    );
  }

  assertNoDanglingReferences(nextData);
  return nextData;
}
