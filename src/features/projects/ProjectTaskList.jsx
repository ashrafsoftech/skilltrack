/* Read-only assigned-task rows on the Project page (Phase 3 DESIGN.md 7G).
   Entries link to the centralized /tasks page; there are no task controls here. */

import { Link } from 'react-router';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getTaskDueStatus, getTaskLinkLabel, getPriorityTone, PRIORITY_LABELS } from '../tasks/taskHelpers.js';

function AssignedTaskRow({
  task,
  todayString,
  plansById,
  skillsById,
  topicsById,
}) {
  const isCompleted = task.status === 'completed';
  const dueStatus = getTaskDueStatus(task, todayString);
  const dueTone =
    dueStatus === 'overdue' ? 'danger' : dueStatus === 'upcoming' ? 'warning' : 'neutral';
  const dueIcon =
    dueStatus === 'overdue' ? AlertCircle : dueStatus === 'upcoming' ? Clock : CalendarClock;
  const dueLabel =
    dueStatus === 'overdue'
      ? `Overdue · ${task.dueDate}`
      : dueStatus === 'upcoming'
        ? `Upcoming · ${task.dueDate}`
        : task.dueDate
          ? `Due ${task.dueDate}`
          : 'No due date';
  const hasLearningLink = Boolean(task.planId || task.skillId || task.topicId);
  const linkLabel = getTaskLinkLabel(task, plansById, skillsById, topicsById);

  return (
    <li className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-border bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <div className="min-w-0 flex-1">
        <Link
          to="/tasks"
          aria-label={`Open task “${task.title}” in My Tasks`}
          className="break-words text-sm font-medium text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {task.title}
        </Link>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <StatusBadge
            tone={isCompleted ? 'success' : 'primary'}
            icon={isCompleted ? CheckCircle2 : Circle}
          >
            {isCompleted ? 'Completed' : 'Pending'}
          </StatusBadge>
          <StatusBadge tone={getPriorityTone(task.priority)}>
            {PRIORITY_LABELS[task.priority]} priority
          </StatusBadge>
          <StatusBadge tone={dueTone} icon={dueIcon}>
            {dueLabel}
          </StatusBadge>
          {hasLearningLink ? <StatusBadge tone="neutral">{linkLabel}</StatusBadge> : null}
        </div>
      </div>
      <Link
        to="/tasks"
        aria-label={`View ${task.title} in My Tasks`}
        className="inline-flex min-h-10 shrink-0 items-center gap-1 self-start rounded-[var(--radius-sm)] px-1 text-[13px] font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9 sm:self-center"
      >
        View in Tasks
        <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </li>
  );
}

export function ProjectTaskList({
  tasks,
  todayString,
  plansById,
  skillsById,
  topicsById,
}) {
  return (
    <ul role="list" className="flex flex-col gap-2.5">
      {tasks.map((task) => (
        <AssignedTaskRow
          key={task.id}
          task={task}
          todayString={todayString}
          plansById={plansById}
          skillsById={skillsById}
          topicsById={topicsById}
        />
      ))}
    </ul>
  );
}
