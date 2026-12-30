/* Calculated selectors for SkillTrack (TECHNICAL_PLAN.md section 6).
   Progress is always calculated from saved data and never stored. */

import { addDays, getLocalDateStringFromTimestamp, getWeekRange } from './dates.js';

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

// Completed tasks divided by all tasks assigned to the project, as a whole
// percentage (0-100). A project with no assigned tasks returns null so the UI
// can show an empty state, never 0%. All assigned tasks count, including tasks
// also linked to a learning plan/skill/topic.
export function getProjectProgress(project, tasks) {
  const projectTasks = tasks.filter((task) => task.projectId === project.id);
  if (projectTasks.length === 0) {
    return null;
  }
  const completedCount = projectTasks.filter((task) => task.status === 'completed').length;
  return Math.round((completedCount / projectTasks.length) * 100);
}

// ---------------------------------------------------------------------------
// Weekly learning goal selectors (Phase 4, P4-D1 / Revision 3).
// A task counts only when it is completed, its local completion date is from
// the current week's Monday through todayString inclusive (future-dated tasks
// inside the same calendar week are excluded), and it is not project-only.
// Skills/topics never count. Weekly activity uses the same eligible set, so
// future days are zero and the chart total always equals the goal count.
// ---------------------------------------------------------------------------

function isProjectOnlyTask(task) {
  return (
    task.projectId !== null &&
    task.projectId !== undefined &&
    (task.planId === null || task.planId === undefined)
  );
}

export function getWeeklyLearningTasks(tasks, todayString) {
  const { start } = getWeekRange(todayString);

  return tasks.filter((task) => {
    if (task.status !== 'completed' || !task.completedAt) {
      return false;
    }
    const localDate = getLocalDateStringFromTimestamp(task.completedAt);
    if (!localDate) {
      return false;
    }
    if (localDate < start || localDate > todayString) {
      return false;
    }
    return !isProjectOnlyTask(task);
  });
}

export function getWeeklyGoalProgress(tasks, settings, todayString) {
  const count = getWeeklyLearningTasks(tasks, todayString).length;
  return {
    count,
    target: settings.weeklyGoal.target,
  };
}

export function getWeeklyActivity(tasks, todayString) {
  const { start } = getWeekRange(todayString);
  const countsByDate = new Map();

  for (const task of getWeeklyLearningTasks(tasks, todayString)) {
    const localDate = getLocalDateStringFromTimestamp(task.completedAt);
    countsByDate.set(localDate, (countsByDate.get(localDate) ?? 0) + 1);
  }

  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return dayLabels.map((dayLabel, index) => {
    const date = addDays(start, index);
    return {
      date,
      dayLabel,
      count: date > todayString ? 0 : (countsByDate.get(date) ?? 0),
    };
  });
}

// Task date helpers: dates are "YYYY-MM-DD" calendar strings, so direct string
// comparison works and avoids time-zone surprises from new Date(dateString).

export function isTaskOverdue(task, todayString) {
  return (
    task.status === 'pending' &&
    task.dueDate !== null &&
    task.dueDate !== undefined &&
    task.dueDate < todayString
  );
}

export function getOverdueTasks(tasks, todayString) {
  return tasks.filter((task) => isTaskOverdue(task, todayString));
}

// Approved boundary: today through today + 7 days inclusive is upcoming.
// Completed tasks are neither overdue nor upcoming.
export function isTaskUpcoming(task, todayString) {
  if (task.status !== 'pending' || task.dueDate === null || task.dueDate === undefined) {
    return false;
  }
  const end = getTaskUpcomingEnd(todayString);
  return task.dueDate >= todayString && task.dueDate <= end;
}

// Kept as a small helper so the boundary lives in one place.
function getTaskUpcomingEnd(todayString) {
  const [year, month, day] = todayString.split('-').map(Number);
  const date = new Date(year, month - 1, day + 7);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function getUpcomingTasks(tasks, todayString) {
  return tasks.filter((task) => isTaskUpcoming(task, todayString));
}

export function filterTasks(tasks, filters = {}) {
  const { status = 'all', priority = 'all', planId = 'all' } = filters;
  return tasks.filter((task) => {
    if (status !== 'all' && task.status !== status) {
      return false;
    }
    if (priority !== 'all' && task.priority !== priority) {
      return false;
    }
    if (planId !== 'all' && task.planId !== planId) {
      return false;
    }
    return true;
  });
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

export function sortTasks(tasks, sortKey = 'due-asc') {
  const list = tasks.slice();
  if (sortKey === 'priority') {
    return list.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
  }
  if (sortKey === 'created') {
    return list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  // Default: due date soonest first, tasks without a due date last.
  return list.sort((a, b) => {
    if (a.dueDate === null && b.dueDate === null) return 0;
    if (a.dueDate === null) return 1;
    if (b.dueDate === null) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  });
}
