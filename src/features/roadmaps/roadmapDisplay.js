/* Small display helpers for roadmap cards and previews. */

export function getRoadmapStats(roadmap) {
  const topicCount = roadmap.skills.reduce(
    (total, skill) => total + (skill.topics ? skill.topics.length : 0),
    0
  );
  return { skillCount: roadmap.skills.length, topicCount };
}

export function getDifficultyTone(difficulty) {
  if (difficulty === 'Intermediate') {
    return 'primary';
  }
  if (difficulty === 'Advanced') {
    return 'warning';
  }
  return 'success';
}
