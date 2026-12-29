/* Pure skill actions: create, update, delete and toggle completion.
   Completion changes always go through syncSkillCompletion. */

import { createId } from '../../lib/ids.js';
import { syncSkillCompletion } from '../../lib/skillCompletion.js';
import { assertNoDanglingReferences } from '../../storage/integrity.js';
import { skillCreateInputSchema, skillEditableFieldsSchema } from '../../storage/schema.js';
import { definedChanges } from './actionUtils.js';
import { ACTIVITY_TYPES, logActivity } from './activity.js';

export function createSkill(data, planId, input) {
  const plan = data.plans.find((item) => item.id === planId);
  if (!plan) {
    throw new Error('Plan not found.');
  }

  const parsed = skillCreateInputSchema.parse(input);
  const siblings = data.skills.filter((skill) => skill.planId === planId);
  const nextOrder =
    siblings.length === 0 ? 0 : Math.max(...siblings.map((skill) => skill.order)) + 1;

  const skill = {
    id: createId(),
    planId,
    title: parsed.title,
    description: parsed.description,
    order: nextOrder,
    completed: false,
    completedAt: null,
    targetDate: parsed.targetDate,
  };

  const nextData = { ...data, skills: [...data.skills, skill] };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function updateSkill(data, skillId, changes) {
  const current = data.skills.find((skill) => skill.id === skillId);
  if (!current) {
    throw new Error('Skill not found.');
  }

  // Only editable fields are taken from changes; completion fields are ignored.
  const combined = { ...current, ...definedChanges(changes) };
  const validated = skillEditableFieldsSchema.parse(combined);
  const updated = {
    ...current,
    title: validated.title,
    description: validated.description,
    targetDate: validated.targetDate,
  };

  const nextData = {
    ...data,
    skills: data.skills.map((skill) => (skill.id === skillId ? updated : skill)),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function deleteSkill(data, skillId) {
  const exists = data.skills.some((skill) => skill.id === skillId);
  if (!exists) {
    throw new Error('Skill not found.');
  }

  // Phase 2 cascade: resources are removed with their skill/topics; tasks are
  // kept with skillId/topicId cleared and planId preserved. Activity is unchanged.
  const topicIds = new Set(
    data.topics.filter((topic) => topic.skillId === skillId).map((topic) => topic.id)
  );
  const nextData = {
    ...data,
    skills: data.skills.filter((skill) => skill.id !== skillId),
    topics: data.topics.filter((topic) => topic.skillId !== skillId),
    resources: data.resources.filter(
      (resource) => resource.skillId !== skillId && !topicIds.has(resource.topicId)
    ),
    tasks: data.tasks.map((task) =>
      task.skillId === skillId || topicIds.has(task.topicId)
        ? { ...task, skillId: null, topicId: null }
        : task
    ),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function toggleSkillComplete(data, skillId, now = new Date().toISOString()) {
  const skill = data.skills.find((item) => item.id === skillId);
  if (!skill) {
    throw new Error('Skill not found.');
  }

  const topics = data.topics.filter((topic) => topic.skillId === skillId);
  const result = syncSkillCompletion(skill, topics, now, 'toggle-skill');
  const topicById = new Map(result.topics.map((topic) => [topic.id, topic]));

  let nextData = {
    ...data,
    skills: data.skills.map((item) => (item.id === skillId ? result.skill : item)),
    topics: data.topics.map((topic) =>
      topic.skillId === skillId ? (topicById.get(topic.id) ?? topic) : topic
    ),
  };

  // Log transitions to complete only.
  const newlyCompletedTopics = topics.filter((topic) => {
    const updated = topicById.get(topic.id);
    return updated && !topic.completed && updated.completed;
  });
  for (const topic of newlyCompletedTopics) {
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
