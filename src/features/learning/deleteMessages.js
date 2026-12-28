/* Plain-language text for the delete confirmation dialogs.
   Each message states what will be removed and what will be kept. */

export function getPlanDeleteMessage(plan, skills, topics) {
  const planSkills = skills.filter((skill) => skill.planId === plan.id);
  const skillIds = new Set(planSkills.map((skill) => skill.id));
  const topicCount = topics.filter((topic) => skillIds.has(topic.skillId)).length;

  if (planSkills.length === 0) {
    return 'This will permanently remove the plan. Your activity history is kept.';
  }

  const skillLabel = `${planSkills.length} ${planSkills.length === 1 ? 'skill' : 'skills'}`;
  const topicLabel = `${topicCount} ${topicCount === 1 ? 'topic' : 'topics'}`;
  return `This will permanently remove the plan, its ${skillLabel} and ${topicLabel}. Your activity history is kept.`;
}

export function getSkillDeleteMessage(skill, topics) {
  const topicCount = topics.filter((topic) => topic.skillId === skill.id).length;
  if (topicCount === 0) {
    return 'This will permanently remove the skill. The plan and your activity history are kept.';
  }
  const topicLabel = `${topicCount} ${topicCount === 1 ? 'topic' : 'topics'}`;
  return `This will permanently remove the skill and its ${topicLabel}. The plan and your activity history are kept.`;
}

export function getTopicDeleteMessage(topic, topics) {
  const siblings = topics.filter((item) => item.skillId === topic.skillId);
  if (siblings.length <= 1) {
    return 'This will permanently remove the skill’s last topic. The skill will remain in its current completion state, and its own checkbox will control it again. Your activity history is kept.';
  }
  return 'This will permanently remove the topic. The skill, its other topics and your activity history are kept.';
}
