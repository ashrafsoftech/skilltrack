/* Integrity checks for references between saved items.
   findDanglingReferences finds two kinds of problem:
   - missing: a link points at an item that does not exist
   - mismatch: a link breaks the parent-child hierarchy
     (a skill belongs to a different plan, or a topic belongs to a different skill)
   It is a helper for tests and development assertions, not a load-time gate,
   so a minor relationship problem never treats saved data as corrupted. */

export function findDanglingReferences(data) {
  const problems = [];

  const plans = new Map(data.plans.map((plan) => [plan.id, plan]));
  const skills = new Map(data.skills.map((skill) => [skill.id, skill]));
  const topics = new Map(data.topics.map((topic) => [topic.id, topic]));
  const projects = new Map(data.projects.map((project) => [project.id, project]));

  function report(kind, entityType, entityId, field, referenceId, message) {
    problems.push({ kind, entityType, entityId, field, referenceId, message });
  }

  // Skills must point at an existing plan.
  for (const skill of data.skills) {
    if (!plans.has(skill.planId)) {
      report('missing', 'skill', skill.id, 'planId', skill.planId, 'Skill points at a plan that does not exist.');
    }
  }

  // Topics must point at an existing skill.
  for (const topic of data.topics) {
    if (!skills.has(topic.skillId)) {
      report('missing', 'topic', topic.id, 'skillId', topic.skillId, 'Topic points at a skill that does not exist.');
    }
  }

  // Tasks and resources share the same link rules.
  function checkPlanSkillTopicLinks(entityType, item) {
    if (item.planId !== null && !plans.has(item.planId)) {
      report('missing', entityType, item.id, 'planId', item.planId, 'Link points at a plan that does not exist.');
    }

    if (item.skillId !== null) {
      const skill = skills.get(item.skillId);
      if (!skill) {
        report('missing', entityType, item.id, 'skillId', item.skillId, 'Link points at a skill that does not exist.');
      } else if (item.planId === null || skill.planId !== item.planId) {
        report(
          'mismatch',
          entityType,
          item.id,
          'skillId',
          item.skillId,
          'Linked skill belongs to a different plan than planId.'
        );
      }
    }

    if (item.topicId !== null) {
      const topic = topics.get(item.topicId);
      if (!topic) {
        report('missing', entityType, item.id, 'topicId', item.topicId, 'Link points at a topic that does not exist.');
      } else if (item.skillId === null || topic.skillId !== item.skillId) {
        report(
          'mismatch',
          entityType,
          item.id,
          'topicId',
          item.topicId,
          'Linked topic belongs to a different skill than skillId.'
        );
      }
    }
  }

  for (const task of data.tasks) {
    checkPlanSkillTopicLinks('task', task);
    if (task.projectId !== null && !projects.has(task.projectId)) {
      report('missing', 'task', task.id, 'projectId', task.projectId, 'Task points at a project that does not exist.');
    }
  }

  for (const resource of data.resources) {
    checkPlanSkillTopicLinks('resource', resource);
  }

  return problems;
}

// Development-mode assertion used by store actions after each change.
// It throws loudly in development and does nothing in production builds.
export function assertNoDanglingReferences(data) {
  if (!import.meta.env || !import.meta.env.DEV) {
    return;
  }
  const problems = findDanglingReferences(data);
  if (problems.length > 0) {
    throw new Error(
      'Integrity check failed: ' + problems.map((problem) => problem.message).join(' ')
    );
  }
}
