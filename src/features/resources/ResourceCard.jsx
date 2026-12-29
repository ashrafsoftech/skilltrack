/* One user resource card inside Learning Details (DESIGN.md section 2C).
   Shows type, title, description, optional external link, association and a
   saved/completed toggle plus edit/delete actions. */

import { CheckCircle2, Circle, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { RESOURCE_TYPE_LABELS } from './resourceHelpers.js';

export function ResourceCard({ resource, associationLabel, onToggleComplete, onEdit, onDelete }) {
  const isCompleted = resource.status === 'completed';
  const hasUrl = Boolean(resource.url);

  return (
    <article className="flex h-full flex-col rounded-[10px] border border-border bg-surface p-4 shadow-[var(--shadow-sm)]">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone="primary">{RESOURCE_TYPE_LABELS[resource.type] ?? resource.type}</StatusBadge>
        <StatusBadge
          tone={isCompleted ? 'success' : 'neutral'}
          icon={isCompleted ? CheckCircle2 : Circle}
        >
          {isCompleted ? 'Completed' : 'Saved'}
        </StatusBadge>
        <StatusBadge tone="neutral">{associationLabel}</StatusBadge>
      </div>

      <h3 className="mt-3 break-words text-[15px] font-semibold leading-[1.4] text-fg">
        {hasUrl ? (
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-baseline gap-1 text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {resource.title}
            <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          </a>
        ) : (
          resource.title
        )}
      </h3>
      {resource.description ? (
        <p className="mt-1.5 break-words text-[13px] leading-[1.5] text-fg-muted">
          {resource.description}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onToggleComplete}
            aria-label={
              isCompleted
                ? `Mark resource saved: ${resource.title}`
                : `Mark resource completed: ${resource.title}`
            }
          >
            {isCompleted ? 'Mark Saved' : 'Mark Completed'}
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onEdit}
            aria-label={`Edit resource: ${resource.title}`}
          >
            <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Button
            variant="dangerGhost"
            size="icon"
            onClick={onDelete}
            aria-label={`Delete resource: ${resource.title}`}
          >
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}
