/* Pure plan actions: create, update, delete and create from a roadmap.
   Each function takes the current data object and returns a new data object.
   Validation happens with the shared Zod schemas before anything is returned. */

import { getTodayString } from '../../lib/dates.js';
import { createId } from '../../lib/ids.js';
import { assertNoDanglingReferences } from '../../storage/integrity.js';
import { planCreateInputSchema, planFieldsSchema } from '../../storage/schema.js';
import { definedChanges } from './actionUtils.js';
import { ACTIVITY_TYPES, logActivity } from './activity.js';

export function createPlan(data, input, now = new Date().toISOString()) {
  const parsed = planCreateInputSchema.parse(input);
  const plan = {
    id: createId(),
    title: parsed.title,
    description: parsed.description,
    category: parsed.category,
    startDate: parsed.startDate,
    targetDate: parsed.targetDate,
    status: 'active',
    sourceRoadmapId: null,
    createdAt: now,
    updatedAt: now,
  };

  let nextData = { ...data, plans: [...data.plans, plan] };
  nextData = logActivity(
    nextData,
    {
      type: ACTIVITY_TYPES.PLAN_CREATED,
      entityType: 'plan',
      entityId: plan.id,
      label: `Created plan: ${plan.title}`,
    },
    now
  );
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function updatePlan(data, planId, changes, now = new Date().toISOString()) {
  const current = data.plans.find((plan) => plan.id === planId);
  if (!current) {
    throw new Error('Plan not found.');
  }

  // Validate the whole resulting plan, not only the changed fields.
  const combined = { ...current, ...definedChanges(changes) };
  const validated = planFieldsSchema.parse(combined);

  const updated = {
    ...current,
    title: validated.title,
    description: validated.description,
    category: validated.category,
    startDate: validated.startDate,
    targetDate: validated.targetDate,
    status: validated.status,
    updatedAt: now,
  };

  const nextData = {
    ...data,
    plans: data.plans.map((plan) => (plan.id === planId ? updated : plan)),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

export function deletePlan(data, planId) {
  const exists = data.plans.some((plan) => plan.id === planId);
  if (!exists) {
    throw new Error('Plan not found.');
  }

  const skillIds = new Set(
    data.skills.filter((skill) => skill.planId === planId).map((skill) => skill.id)
  );
  const topicIds = new Set(
    data.topics.filter((topic) => skillIds.has(topic.skillId)).map((topic) => topic.id)
  );

  // Phase 2 cascade: resources are removed with their plan/skill/topic; tasks
  // are kept with their plan/skill/topic links cleared. Activity is unchanged.
  const nextData = {
    ...data,
    plans: data.plans.filter((plan) => plan.id !== planId),
    skills: data.skills.filter((skill) => skill.planId !== planId),
    topics: data.topics.filter((topic) => !skillIds.has(topic.skillId)),
    resources: data.resources.filter(
      (resource) =>
        resource.planId !== planId &&
        !skillIds.has(resource.skillId) &&
        !topicIds.has(resource.topicId)
    ),
    tasks: data.tasks.map((task) =>
      task.planId === planId || skillIds.has(task.skillId) || topicIds.has(task.topicId)
        ? { ...task, planId: null, skillId: null, topicId: null }
        : task
    ),
  };
  assertNoDanglingReferences(nextData);
  return nextData;
}

// Copy a roadmap into a user's own plan with new IDs and independent content.
export function createPlanFromRoadmap(data, roadmap, now = new Date().toISOString()) {
  if (!roadmap || typeof roadmap !== 'object') {
    throw new Error('Roadmap is required.');
  }

  const planId = createId();
  const plan = {
    id: planId,
    title: roadmap.title,
    description: roadmap.description ?? '',
    category: roadmap.category,
    startDate: getTodayString(new Date(now)),
    targetDate: null,
    status: 'active',
    sourceRoadmapId: roadmap.id,
    createdAt: now,
    updatedAt: now,
  };

  const newSkills = [];
  const newTopics = [];

  // Build the copy directly: one deep copy, no createSkill/createTopic loop,
  // no completion activity and every item starts incomplete.
  roadmap.skills.forEach((roadmapSkill, skillIndex) => {
    const skillId = createId();
    newSkills.push({
      id: skillId,
      planId,
      title: roadmapSkill.title,
      description: roadmapSkill.description ?? '',
      order: skillIndex,
      completed: false,
      completedAt: null,
      targetDate: null,
    });
    (roadmapSkill.topics ?? []).forEach((roadmapTopic, topicIndex) => {
      newTopics.push({
        id: createId(),
        skillId,
        title: typeof roadmapTopic === 'string' ? roadmapTopic : roadmapTopic.title,
        order: topicIndex,
        completed: false,
        completedAt: null,
      });
    });
  });

  let nextData = {
    ...data,
    plans: [...data.plans, plan],
    skills: [...data.skills, ...newSkills],
    topics: [...data.topics, ...newTopics],
  };
  nextData = logActivity(
    nextData,
    {
      type: ACTIVITY_TYPES.PLAN_CREATED,
      entityType: 'plan',
      entityId: planId,
      label: `Created plan from roadmap: ${plan.title}`,
    },
    now
  );
  assertNoDanglingReferences(nextData);
  return nextData;
}
