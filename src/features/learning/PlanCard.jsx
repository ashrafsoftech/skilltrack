/* Learning plan card for My Learning (DESIGN.md section 2.1).
   The title link is stretched over the card so the whole card opens the plan,
   while the Edit and Delete buttons stay above the link and clickable. */

import { Link } from 'react-router';
import { CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { CategoryPill } from '../../components/CategoryPill.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { getPlanProgress } from '../../lib/selectors.js';

export function PlanCard({ plan, skills, topics, onEdit, onDelete }) {
  const planSkills = skills.filter((skill) => skill.planId === plan.id);
  const progress = getPlanProgress(plan, skills, topics);
  const isCompleted = plan.status === 'completed';

  return (
    <article className="relative flex h-full flex-col rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[var(--shadow-hover)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryPill>{plan.category}</CategoryPill>
          <StatusBadge
            tone={isCompleted ? 'success' : 'primary'}
            icon={isCompleted ? CheckCircle2 : Circle}
          >
            {isCompleted ? 'Completed' : 'Active'}
          </StatusBadge>
        </div>
        <div className="relative z-10 flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(plan)}
            aria-label={`Edit plan: ${plan.title}`}
          >
            <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Button
            variant="dangerGhost"
            size="icon"
            onClick={() => onDelete(plan)}
            aria-label={`Delete plan: ${plan.title}`}
          >
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <h3 className="mt-3 text-base font-semibold leading-[1.35] text-fg lg:text-lg">
        <Link
          to={`/learning/${plan.id}`}
          className="after:absolute after:inset-0 after:rounded-[var(--radius-lg)] after:content-[''] hover:underline focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-2"
        >
          {plan.title}
        </Link>
      </h3>
      {plan.description ? (
        <p className="mt-1.5 line-clamp-2 text-sm leading-[1.5] text-fg-muted">
          {plan.description}
        </p>
      ) : null}

      <div className="mt-4">
        <ProgressBar value={progress} label={`${plan.title} progress`} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-xs text-fg-muted">
        <span>
          {planSkills.length} {planSkills.length === 1 ? 'skill' : 'skills'}
        </span>
        <span>Started: {plan.startDate}</span>
        {plan.targetDate ? <span>Target: {plan.targetDate}</span> : null}
      </div>
    </article>
  );
}
