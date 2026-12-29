/* Display helpers for projects (Phase 3). */

export const PROJECT_STATUS_LABELS = {
  planned: 'Planned',
  'in-progress': 'In Progress',
  'on-hold': 'On Hold',
  completed: 'Completed',
};

export const PROJECT_STATUS_OPTIONS = [
  { value: 'planned', label: 'Planned' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'on-hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
];

export function getProjectStatusTone(status) {
  if (status === 'in-progress') return 'primary';
  if (status === 'on-hold') return 'warning';
  if (status === 'completed') return 'success';
  return 'neutral';
}

export function formatProjectDate(dateString) {
  if (!dateString) {
    return '';
  }
  const [year, month, day] = dateString.split('-').map(Number);
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${months[month - 1]} ${day}, ${year}`;
}

// Counts assigned tasks for the progress ratio shown beside the progress bar.
export function getProjectTaskStats(project, tasks) {
  const projectTasks = tasks.filter((task) => task.projectId === project.id);
  const completed = projectTasks.filter((task) => task.status === 'completed').length;
  return { total: projectTasks.length, completed };
}
