/* Read-only task details dialog with Mark Complete/Mark Pending, Edit and Delete. */

import { CalendarClock, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { Modal } from '../../components/Modal.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getPriorityTone, PRIORITY_LABELS, getTaskDueStatus } from './taskHelpers.js';
import { TaskProjectBadge } from './TaskProjectBadge.jsx';

function InfoRow({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-fg-muted">{label}</dt>
      <dd className="mt-0.5 text-sm text-fg">{children}</dd>
    </div>
  );
}

export function TaskDetailsModal({
  task,
  todayString,
  linkLabel,
  projectTitle = null,
  onClose,
  onToggleComplete,
  onEdit,
  onDelete,
}) {
  // Keep the Modal mounted when no task is selected, so closing the dialog
  // lets Modal run its focus-restoration effect instead of being unmounted.
  if (!task) {
    return <Modal isOpen={false} onClose={onClose} title="Task Details">{null}</Modal>;
  }

  const isCompleted = task.status === 'completed';
  const dueStatus = getTaskDueStatus(task, todayString);
  const dueTone =
    dueStatus === 'overdue' ? 'danger' : dueStatus === 'upcoming' ? 'warning' : 'neutral';

  return (
    <Modal
      isOpen={Boolean(task)}
      onClose={onClose}
      title="Task Details"
      maxWidthClass="max-w-[480px]"
      footer={
        <>
          <Button variant="dangerGhost" size="sm" onClick={() => onDelete(task)}>
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
            Delete
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onEdit(task)}>
            <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
            Edit
          </Button>
          <Button size="sm" onClick={() => onToggleComplete(task.id)}>
            {isCompleted ? 'Mark Pending' : 'Mark Complete'}
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone={isCompleted ? 'success' : 'primary'} icon={isCompleted ? CheckCircle2 : Circle}>
          {isCompleted ? 'Completed' : 'Pending'}
        </StatusBadge>
        <StatusBadge tone={getPriorityTone(task.priority)}>
          {PRIORITY_LABELS[task.priority]} priority
        </StatusBadge>
        {task.dueDate ? (
          <StatusBadge tone={dueTone} icon={CalendarClock}>
            {dueStatus === 'overdue'
              ? `Overdue · ${task.dueDate}`
              : dueStatus === 'upcoming'
                ? `Upcoming · ${task.dueDate}`
                : `Due ${task.dueDate}`}
          </StatusBadge>
        ) : (
          <StatusBadge tone="neutral">No due date</StatusBadge>
        )}
        <TaskProjectBadge projectTitle={projectTitle} />
      </div>

      <h3 className="mt-3 break-words text-lg font-semibold leading-[1.35] text-fg">
        {task.title}
      </h3>
      {task.description ? (
        <p className="mt-2 whitespace-pre-line text-sm leading-[1.6] text-fg-muted">
          {task.description}
        </p>
      ) : (
        <p className="mt-2 text-sm text-fg-muted">No description.</p>
      )}

      <dl className="mt-4 grid grid-cols-1 gap-3 rounded-[var(--radius-md)] bg-surface-muted p-4 sm:grid-cols-2">
        <InfoRow label="Due date">{task.dueDate ?? 'No due date'}</InfoRow>
        <InfoRow label="Created">{task.createdAt}</InfoRow>
        <InfoRow label="Learning link">{linkLabel}</InfoRow>
        <InfoRow label="Project">{projectTitle ?? 'No project'}</InfoRow>
        <InfoRow label="Completed">{task.completedAt ?? 'Not completed'}</InfoRow>
      </dl>
    </Modal>
  );
}
