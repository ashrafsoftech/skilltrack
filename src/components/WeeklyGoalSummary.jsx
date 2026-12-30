/* Shared weekly learning-goal summary used on Dashboard and Progress (Phase 4).
   Target 0 means "no weekly target set": show the real count but no percentage
   or goal-completion claim. */

import { CheckCircle2 } from 'lucide-react';
import { ProgressBar } from './ProgressBar.jsx';
import { StatusBadge } from './StatusBadge.jsx';

export function WeeklyGoalSummary({ count, target }) {
  if (target === 0) {
    return (
      <div>
        <p className="text-[15px] font-semibold leading-[1.4] text-fg">No weekly target set</p>
        <p className="mt-1 text-[13px] leading-[1.5] text-fg-muted">
          {count} completed learning tasks this week
        </p>
      </div>
    );
  }

  const isGoalMet = count >= target;
  const percentage = Math.min(100, Math.round((count / target) * 100));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[15px] font-semibold leading-[1.4] text-fg">
          {count} of {target} completed learning tasks this week
        </p>
        {isGoalMet ? (
          <StatusBadge tone="success" icon={CheckCircle2}>
            Goal met
          </StatusBadge>
        ) : null}
      </div>
      <div className="mt-3">
        <ProgressBar
          value={percentage}
          label="Weekly learning goal progress"
          emptyLabel="No weekly target set"
          showValue={false}
        />
      </div>
    </div>
  );
}
