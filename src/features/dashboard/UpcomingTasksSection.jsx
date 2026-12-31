/* Upcoming tasks section on Dashboard (Phase 4 DESIGN.md 2A.4).
   Rows open the full shared TaskDetailsModal via the parent handler. */

import { Link } from 'react-router';
import { Calendar, Clock } from 'lucide-react';
import { addDays } from '../../lib/dates.js';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getPriorityTone, PRIORITY_LABELS, getTaskLinkLabel } from '../tasks/taskHelpers.js';
import { formatShortDate } from './dashboardHelpers.js';

function getDuePresentation(task, todayString) {
  const tomorrow = addDays(todayString, 1);
  if (task.dueDate === todayString) {
    return { label: 'Today', tone: 'warning' };
  }
  if (task.dueDate === tomorrow) {
    return { label: 'Tomorrow', tone: 'warning' };
  }
  const dueStatus =
    task.dueDate && task.dueDate <= addDays(todayString, 7) ? 'upcoming' : 'later';
  return {
    label: formatShortDate(task.dueDate),
    tone: dueStatus === 'upcoming' ? 'warning' : 'neutral',
  };
}

export function UpcomingTasksSection({
  tasks,
  todayString,
  plansById,
  skillsById,
  topicsById,
  projectsById,
  onView,
}) {
  return (
    <section aria-labelledby="dashboard-upcoming-tasks-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2
          id="dashboard-upcoming-tasks-heading"
          className="text-lg font-semibold leading-[1.35] text-fg"
        >
          Upcoming tasks
        </h2>
        <Link
          to="/tasks"
          aria-label="View all upcoming tasks"
          className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
        >
          View all
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-6 text-center">
          <p className="text-sm leading-[1.5] text-fg-muted">No upcoming tasks in the next 7 days.</p>
          <Link
            to="/tasks"
            className="mt-3 inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
          >
            My Tasks
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-sm)]">
          {tasks.map((task) => {
            const linkLabel = getTaskLinkLabel(task, plansById, skillsById, topicsById);
            const projectTitle = task.projectId ? projectsById.get(task.projectId)?.title : null;
            const context = [
              linkLabel !== 'No learning link' ? linkLabel : null,
              projectTitle ? `Project: ${projectTitle}` : null,
            ]
              .filter(Boolean)
              .join(' · ');
            const due = getDuePresentation(task, todayString);

            return (
              <button
                key={task.id}
                type="button"
                onClick={() => onView(task.id)}
                className="flex min-h-12 w-full flex-col items-start gap-2 px-4 py-3.5 text-left transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:flex-row sm:items-center sm:justify-between sm:gap-3"
              >
                <span className="w-full min-w-0 sm:flex-1">
                  <span className="block break-words text-sm font-medium text-fg">
                    {task.title}
                  </span>
                  {context ? (
                    <span className="mt-0.5 block break-words text-xs text-fg-muted">
                      {context}
                    </span>
                  ) : null}
                </span>
                <span className="flex w-full shrink-0 flex-wrap items-center gap-1.5 sm:w-auto sm:justify-end">
                  <StatusBadge tone={getPriorityTone(task.priority)}>
                    {PRIORITY_LABELS[task.priority]} priority
                  </StatusBadge>
                  <StatusBadge
                    tone={due.tone === 'warning' ? 'warning' : 'neutral'}
                    icon={due.tone === 'warning' ? Clock : Calendar}
                  >
                    {due.label}
                  </StatusBadge>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
