/* One task row on My Tasks (DESIGN.md section 2A).
   Shows completion checkbox, title, description, priority and due-date status
   with words/icons as well as colour, and action controls. */

import { CalendarClock, CheckCircle2, Circle, Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { Checkbox } from '../../components/Checkbox.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getPriorityTone, PRIORITY_LABELS, getTaskDueStatus } from './taskHelpers.js';
import { TaskProjectBadge } from './TaskProjectBadge.jsx';

export function TaskCard({
  task,
  todayString,
  linkLabel,
  projectTitle = null,
  onToggleComplete,
  onView,
  onEdit,
  onDelete,
}) {
  const isCompleted = task.status === 'completed';
  const dueStatus = getTaskDueStatus(task, todayString);
  const dueTone =
    dueStatus === 'overdue' ? 'danger' : dueStatus === 'upcoming' ? 'warning' : 'neutral';
  const dueLabel =
    dueStatus === 'overdue'
      ? `Overdue · ${task.dueDate}`
      : dueStatus === 'upcoming'
        ? `Upcoming · ${task.dueDate}`
        : task.dueDate
          ? `Due ${task.dueDate}`
          : 'No due date';
  const DueIcon = dueStatus === 'overdue' ? CalendarClock : CalendarClock;

  return (
    <article
      className={`rounded-[10px] border border-border bg-surface px-4 py-4 shadow-[var(--shadow-sm)] lg:px-5 ${
        isCompleted ? 'opacity-90' : ''
      }`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <Checkbox
            checked={isCompleted}
            onChange={onToggleComplete}
            label={
              isCompleted ? `Mark ${task.title} pending` : `Mark ${task.title} complete`
            }
          />
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={onView}
              className="flex min-h-10 w-full items-center text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-0"
            >
              <span
                className={`text-[15px] font-semibold leading-[1.4] ${
                  isCompleted ? 'text-fg-muted line-through' : 'text-fg'
                }`}
              >
                {task.title}
              </span>
            </button>
            {task.description ? (
              <p className="mt-0.5 truncate text-[13px] leading-[1.5] text-fg-muted">
                {task.description}
              </p>
            ) : null}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <StatusBadge
                tone={isCompleted ? 'success' : 'primary'}
                icon={isCompleted ? CheckCircle2 : Circle}
              >
                {isCompleted ? 'Completed' : 'Pending'}
              </StatusBadge>
              <StatusBadge tone={getPriorityTone(task.priority)}>
                {PRIORITY_LABELS[task.priority]} priority
              </StatusBadge>
              <StatusBadge tone={dueTone} icon={DueIcon}>
                {dueLabel}
              </StatusBadge>
              <StatusBadge tone="neutral">{linkLabel}</StatusBadge>
              <TaskProjectBadge projectTitle={projectTitle} />
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 self-end lg:self-start">
          <Button
            variant="ghost"
            size="icon"
            onClick={onView}
            aria-label={`View details for task: ${task.title}`}
          >
            <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onEdit}
            aria-label={`Edit task: ${task.title}`}
          >
            <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Button
            variant="dangerGhost"
            size="icon"
            onClick={onDelete}
            aria-label={`Delete task: ${task.title}`}
          >
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}
