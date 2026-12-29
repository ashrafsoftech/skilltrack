/* Plain-language text for the delete confirmation dialogs.
   Each message states what will be removed and what will be kept.
   Phase 2 adds resource removal and task link clearing to the cascade text,
   while keeping the exact Phase 1 wording when nothing else is affected. */

function plural(count, singular, pluralWord) {
  return `${count} ${count === 1 ? singular : pluralWord}`;
}

function affectedResourcesForPlan(plan, resources, skills, topics) {
  const skillIds = new Set(skills.filter((skill) => skill.planId === plan.id).map((s) => s.id));
  const topicIds = new Set(
    topics.filter((topic) => skillIds.has(topic.skillId)).map((topic) => topic.id)
  );
  return resources.filter(
    (resource) =>
      resource.planId === plan.id ||
      skillIds.has(resource.skillId) ||
      topicIds.has(resource.topicId)
  ).length;
}

function affectedTasksForPlan(plan, skills, topics, tasks) {
  const skillIds = new Set(skills.filter((skill) => skill.planId === plan.id).map((s) => s.id));
  const topicIds = new Set(
    topics.filter((topic) => skillIds.has(topic.skillId)).map((topic) => topic.id)
  );
  return tasks.filter(
    (task) =>
      task.planId === plan.id ||
      skillIds.has(task.skillId) ||
      topicIds.has(task.topicId)
  ).length;
}

function affectedResourcesForSkill(skill, resources, topics) {
  const topicIds = new Set(
    topics.filter((topic) => topic.skillId === skill.id).map((topic) => topic.id)
  );
  return resources.filter(
    (resource) => resource.skillId === skill.id || topicIds.has(resource.topicId)
  ).length;
}

function affectedTasksForSkill(skill, topics, tasks) {
  const topicIds = new Set(
    topics.filter((topic) => topic.skillId === skill.id).map((topic) => topic.id)
  );
  return tasks.filter(
    (task) => task.skillId === skill.id || topicIds.has(task.topicId)
  ).length;
}

function taskSentence(count, linkText) {
  if (count === 0) {
    return '';
  }
  if (count === 1) {
    return `1 task will be kept; its ${linkText} will be cleared.`;
  }
  return `${count} tasks will be kept; their ${linkText} will be cleared.`;
}

export function getPlanDeleteMessage(plan, skills, topics, resources = [], tasks = []) {
  const planSkills = skills.filter((skill) => skill.planId === plan.id);
  const skillIds = new Set(planSkills.map((skill) => skill.id));
  const topicIds = new Set(topics.filter((topic) => skillIds.has(topic.skillId)).map((t) => t.id));
  const topicCount = topicIds.size;
  const affectedResources = affectedResourcesForPlan(plan, resources, skills, topics);
  const affectedTasks = affectedTasksForPlan(plan, skills, topics, tasks);

  if (affectedResources === 0 && affectedTasks === 0) {
    if (planSkills.length === 0) {
      return 'This will permanently remove the plan. Your activity history is kept.';
    }
    const skillLabel = plural(planSkills.length, 'skill', 'skills');
    const topicLabel = plural(topicCount, 'topic', 'topics');
    return `This will permanently remove the plan, its ${skillLabel} and ${topicLabel}. Your activity history is kept.`;
  }

  const removal =
    planSkills.length === 0
      ? 'This will permanently remove the plan.'
      : `This will permanently remove the plan, its ${plural(planSkills.length, 'skill', 'skills')} and ${plural(topicCount, 'topic', 'topics')}.`;
  const parts = [removal];
  if (affectedResources > 0) {
    parts.push(
      `${plural(affectedResources, 'resource', 'resources')} will be permanently removed.`
    );
  }
  const taskText = taskSentence(affectedTasks, 'plan, skill and topic links');
  if (taskText) {
    parts.push(taskText);
  }
  parts.push('Your activity history is kept.');
  return parts.join(' ');
}

export function getSkillDeleteMessage(skill, topics, resources = [], tasks = []) {
  const topicCount = topics.filter((topic) => topic.skillId === skill.id).length;
  const affectedResources = affectedResourcesForSkill(skill, resources, topics);
  const affectedTasks = affectedTasksForSkill(skill, topics, tasks);

  if (affectedResources === 0 && affectedTasks === 0) {
    if (topicCount === 0) {
      return 'This will permanently remove the skill. The plan and your activity history are kept.';
    }
    const topicLabel = plural(topicCount, 'topic', 'topics');
    return `This will permanently remove the skill and its ${topicLabel}. The plan and your activity history are kept.`;
  }

  const removal =
    topicCount === 0
      ? 'This will permanently remove the skill.'
      : `This will permanently remove the skill and its ${plural(topicCount, 'topic', 'topics')}.`;
  const parts = [removal];
  if (affectedResources > 0) {
    parts.push(
      `${plural(affectedResources, 'resource', 'resources')} will be permanently removed.`
    );
  }
  const taskText = taskSentence(affectedTasks, 'skill and topic links');
  if (taskText) {
    parts.push(taskText);
  }
  parts.push('The plan and your activity history are kept.');
  return parts.join(' ');
}

export function getTopicDeleteMessage(topic, topics, resources = [], tasks = []) {
  const siblings = topics.filter((item) => item.skillId === topic.skillId);
  const affectedResources = resources.filter((resource) => resource.topicId === topic.id).length;
  const affectedTasks = tasks.filter((task) => task.topicId === topic.id).length;

  if (affectedResources === 0 && affectedTasks === 0) {
    if (siblings.length <= 1) {
      return 'This will permanently remove the skill’s last topic. The skill will remain in its current completion state, and its own checkbox will control it again. Your activity history is kept.';
    }
    return 'This will permanently remove the topic. The skill, its other topics and your activity history are kept.';
  }

  const removal =
    siblings.length <= 1
      ? 'This will permanently remove the skill’s last topic. The skill will remain in its current completion state, and its own checkbox will control it again.'
      : 'This will permanently remove the topic. The skill and its other topics are kept.';
  const parts = [removal];
  if (affectedResources > 0) {
    parts.push(
      `${plural(affectedResources, 'resource', 'resources')} will be permanently removed.`
    );
  }
  const taskText = taskSentence(affectedTasks, 'topic link');
  if (taskText) {
    parts.push(taskText);
  }
  parts.push('Your activity history is kept.');
  return parts.join(' ');
}