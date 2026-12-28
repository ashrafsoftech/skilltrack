/* Calculated selectors for SkillTrack (TECHNICAL_PLAN.md section 6).
   Progress is always calculated from saved data and never stored. */

// A skill with no topics uses its own checkbox (0 or 1).
// A skill with topics uses completed topics divided by total topics.
export function getSkillProgress(skill, topics) {
  if (!topics || topics.length === 0) {
    return skill.completed ? 1 : 0;
  }
  const completedCount = topics.filter((topic) => topic.completed).length;
  return completedCount / topics.length;
}

// Average of a plan's skills' progress, as a whole percentage (0-100).
// A plan with no skills returns null so the UI can show an empty state, never 0%.
export function getPlanProgress(plan, skills, allTopics) {
  const planSkills = skills.filter((skill) => skill.planId === plan.id);
  if (planSkills.length === 0) {
    return null;
  }

  const totalProgress = planSkills.reduce((sum, skill) => {
    const skillTopics = allTopics.filter((topic) => topic.skillId === skill.id);
    return sum + getSkillProgress(skill, skillTopics);
  }, 0);

  return Math.round((totalProgress / planSkills.length) * 100);
}
