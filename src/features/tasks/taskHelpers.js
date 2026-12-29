/* Shared display helpers for tasks. */

export const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' };

export function getPriorityTone(priority) {
  if (priority === 'high') return 'danger';
  if (priority === 'medium') return 'warning';
  return 'neutral';
}

export function getTaskDueStatus(task, todayString) {
  if (task.status === 'completed' || !task.dueDate) {
    return 'none';
  }
  if (task.dueDate < todayString) {
    return 'overdue';
  }
  const end = addSevenDays(todayString);
  if (task.dueDate <= end) {
    return 'upcoming';
  }
  return 'later';
}

function addSevenDays(todayString) {
  const [year, month, day] = todayString.split('-').map(Number);
  const date = new Date(year, month - 1, day + 7);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function getTaskLinkLabel(task, plansById, skillsById, topicsById) {
  if (task.topicId && topicsById.has(task.topicId)) {
    return `Topic: ${topicsById.get(task.topicId).title}`;
  }
  if (task.skillId && skillsById.has(task.skillId)) {
    return `Skill: ${skillsById.get(task.skillId).title}`;
  }
  if (task.planId && plansById.has(task.planId)) {
    return `Plan: ${plansById.get(task.planId).title}`;
  }
  if (!task.planId && !task.skillId && !task.topicId) {
    return 'No learning link';
  }
  return 'Learning link';
}

// Returns the associated project's title, or null when unassigned/not found.
export function getTaskProjectTitle(task, projectsById) {
  if (!task.projectId || !projectsById?.has(task.projectId)) {
    return null;
  }
  return projectsById.get(task.projectId).title;
}
