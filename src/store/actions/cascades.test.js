/* Unit tests for delete cascades with tasks and resources, and delete messages. */

import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../../storage/defaults.js';
import { findDanglingReferences } from '../../storage/integrity.js';
import {
  getPlanDeleteMessage,
  getSkillDeleteMessage,
  getTopicDeleteMessage,
} from '../../features/learning/deleteMessages.js';
import { createPlan } from './plans.js';
import { deletePlan } from './plans.js';
import { createProject } from './projects.js';
import { createResource } from './resources.js';
import { createSkill } from './skills.js';
import { deleteSkill } from './skills.js';
import { createTask } from './tasks.js';
import { createTopic } from './topics.js';
import { deleteTopic } from './topics.js';

const NOW = '2026-12-28T10:00:00.000Z';

function setup() {
  let data = createPlan(
    createDefaultData(),
    {
      title: 'Plan A',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-28',
      targetDate: null,
    },
    NOW
  );
  const planA = data.plans[0].id;
  data = createPlan(
    data,
    {
      title: 'Plan B',
      description: '',
      category: 'Backend',
      startDate: '2026-12-28',
      targetDate: null,
    },
    NOW
  );
  const planB = data.plans[1].id;
  data = createSkill(data, planA, { title: 'Skill A1' });
  data = createSkill(data, planA, { title: 'Skill A2' });
  data = createSkill(data, planB, { title: 'Skill B1' });
  const skillA1 = data.skills.find((s) => s.title === 'Skill A1').id;
  const skillA2 = data.skills.find((s) => s.title === 'Skill A2').id;
  const skillB1 = data.skills.find((s) => s.title === 'Skill B1').id;
  data = createTopic(data, skillA1, { title: 'Topic A1' }, NOW);
  data = createTopic(data, skillA1, { title: 'Topic A2' }, NOW);
  data = createTopic(data, skillB1, { title: 'Topic B1' }, NOW);
  const topicA1 = data.topics.find((t) => t.title === 'Topic A1').id;
  const topicA2 = data.topics.find((t) => t.title === 'Topic A2').id;
  const topicB1 = data.topics.find((t) => t.title === 'Topic B1').id;
  data = createResource(data, { title: 'R plan A', type: 'article', url: 'https://a', planId: planA }, NOW);
  data = createResource(data, { title: 'R skill A1', type: 'article', url: 'https://a', planId: planA, skillId: skillA1 }, NOW);
  data = createResource(data, { title: 'R topic A1', type: 'article', url: 'https://a', planId: planA, skillId: skillA1, topicId: topicA1 }, NOW);
  data = createResource(data, { title: 'R plan B', type: 'article', url: 'https://b', planId: planB }, NOW);
  data = createTask(data, { title: 'T plan A', planId: planA }, NOW);
  data = createTask(data, { title: 'T skill A1', planId: planA, skillId: skillA1 }, NOW);
  data = createTask(data, { title: 'T topic A1', planId: planA, skillId: skillA1, topicId: topicA1 }, NOW);
  data = createTask(data, { title: 'T plan B', planId: planB }, NOW);
  return { data, planA, planB, skillA1, skillA2, skillB1, topicA1, topicA2, topicB1 };
}

describe('delete cascades', () => {
  it('deletePlan removes its resources and clears task links while keeping tasks/activity', () => {
    const setupData = setup();
    const { data, planA, planB } = setupData;
    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    const otherTasks = data.tasks.filter((task) => task.planId === planB);
    const next = deletePlan(data, planA);

    expect(next.plans.map((plan) => plan.id)).toEqual([planB]);
    expect(next.skills.every((skill) => skill.planId === planB)).toBe(true);
    expect(next.topics.map((topic) => topic.title)).toEqual(['Topic B1']);
    expect(next.resources.map((resource) => resource.title)).toEqual(['R plan B']);
    const clearedTasks = next.tasks.filter((task) => task.title.startsWith('T '));
    expect(clearedTasks).toHaveLength(4);
    expect(clearedTasks.filter((task) => task.planId === null)).toHaveLength(3);
    expect(clearedTasks.every((task) => task.skillId === null && task.topicId === null)).toBe(true);
    expect(next.tasks.filter((task) => task.planId === planB)).toEqual(otherTasks);
    expect(next.activity).toEqual(activityBefore);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('deleteSkill removes its resources and clears skill/topic links, preserving planId', () => {
    const { data, planA, skillA1, topicB1 } = setup();
    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    const next = deleteSkill(data, skillA1);

    expect(next.resources.map((resource) => resource.title).sort()).toEqual(['R plan A', 'R plan B']);
    const tasks = next.tasks;
    const tSkill = tasks.find((task) => task.title === 'T skill A1');
    const tTopic = tasks.find((task) => task.title === 'T topic A1');
    expect(tSkill.skillId).toBeNull();
    expect(tSkill.planId).toBe(planA);
    expect(tTopic.skillId).toBeNull();
    expect(tTopic.topicId).toBeNull();
    expect(tTopic.planId).toBe(planA);
    // Unrelated topic remains and its task is untouched.
    expect(next.topics.some((topic) => topic.id === topicB1)).toBe(true);
    expect(tasks.filter((task) => task.planId === planA).length).toBe(3);
    expect(next.activity).toEqual(activityBefore);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('deleteTopic removes only its resources and clears only topicId on tasks', () => {
    const { data, skillA1, topicA1 } = setup();
    const activityBefore = JSON.parse(JSON.stringify(data.activity));
    const next = deleteTopic(data, topicA1, NOW);

    expect(next.resources.map((resource) => resource.title).sort()).toEqual([
      'R plan A',
      'R plan B',
      'R skill A1',
    ]);
    const task = next.tasks.find((item) => item.title === 'T topic A1');
    expect(task.planId).not.toBeNull();
    expect(task.skillId).toBe(skillA1);
    expect(task.topicId).toBeNull();
    expect(next.activity).toEqual(activityBefore);
    expect(findDanglingReferences(next)).toEqual([]);
  });

  it('plan/skill/topic deletes preserve task.projectId and project progress links', () => {
    const { data: base } = setup();
    const withProject = createProject(
      base,
      { title: 'Linked project', startDate: '2026-12-28' },
      NOW
    );
    const projectId = withProject.projects[0].id;
    const data = {
      ...withProject,
      tasks: withProject.tasks.map((task) => ({ ...task, projectId })),
    };
    const planA = data.plans[0].id;
    const skillA1 = data.skills.find((skill) => skill.title === 'Skill A1').id;
    const topicA1 = data.topics.find((topic) => topic.title === 'Topic A1').id;

    const afterPlan = deletePlan(data, planA);
    expect(afterPlan.tasks.every((task) => task.projectId === projectId)).toBe(true);

    const afterSkill = deleteSkill(data, skillA1);
    expect(afterSkill.tasks.every((task) => task.projectId === projectId)).toBe(true);

    const afterTopic = deleteTopic(data, topicA1, NOW);
    expect(afterTopic.tasks.every((task) => task.projectId === projectId)).toBe(true);
    expect(findDanglingReferences(afterTopic)).toEqual([]);
  });
});

describe('delete messages', () => {
  it('keeps the exact Phase 1 wording when no tasks/resources are affected', () => {
    const data = createDefaultData();
    const plan = { id: 'p1' };
    const skill = { id: 's1' };
    const topic = { id: 't1', skillId: 's1' };
    expect(getPlanDeleteMessage(plan, [], [])).toBe(
      'This will permanently remove the plan. Your activity history is kept.'
    );
    expect(getSkillDeleteMessage(skill, [])).toBe(
      'This will permanently remove the skill. The plan and your activity history are kept.'
    );
    expect(getTopicDeleteMessage(topic, [topic])).toContain('skill’s last topic');
    expect(data.activity).toHaveLength(0);
  });

  it('mentions removed resources and kept/cleared tasks when affected', () => {
    const { data, planA, skillA1, topicA1 } = setup();
    const plan = data.plans.find((item) => item.id === planA);
    const planMessage = getPlanDeleteMessage(plan, data.skills, data.topics, data.resources, data.tasks);
    expect(planMessage).toMatch(/3 resources will be permanently removed/);
    expect(planMessage).toMatch(/3 tasks will be kept; their plan, skill and topic links will be cleared/);
    expect(planMessage).toMatch(/activity history is kept/);

    const skill = data.skills.find((item) => item.id === skillA1);
    const skillMessage = getSkillDeleteMessage(skill, data.topics, data.resources, data.tasks);
    expect(skillMessage).toMatch(/2 resources will be permanently removed/);
    expect(skillMessage).toMatch(/2 tasks will be kept; their skill and topic links will be cleared/);
    expect(skillMessage).toMatch(/The plan and your activity history are kept/);

    const topic = data.topics.find((item) => item.id === topicA1);
    const topicMessage = getTopicDeleteMessage(topic, data.topics, data.resources, data.tasks);
    expect(topicMessage).toMatch(/1 resource will be permanently removed/);
    expect(topicMessage).toMatch(/1 task will be kept; its topic link will be cleared/);
  });
});
