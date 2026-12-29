/* Readable text for the project delete confirmation dialog.
   States what is removed and what is kept, including tasks and activity. */

export function getProjectDeleteMessage(project, tasks = []) {
  const assignedTasks = tasks.filter((task) => task.projectId === project.id).length;

  if (assignedTasks === 0) {
    return `Are you sure you want to delete “${project.title}”? This removes the project while preserving your activity history.`;
  }

  if (assignedTasks === 1) {
    return `Are you sure you want to delete “${project.title}”? The project will be removed, and 1 assigned task will keep all its details and learning links with only its project link cleared. Activity history is preserved.`;
  }

  return `Are you sure you want to delete “${project.title}”? The project will be removed, and ${assignedTasks} assigned tasks will keep all their details and learning links with only their project link cleared. Activity history is preserved.`;
}
