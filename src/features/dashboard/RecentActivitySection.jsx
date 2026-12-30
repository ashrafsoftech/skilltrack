/* Recent activity section on Dashboard (Phase 4 DESIGN.md 2A.5).
   Displays existing activity entries only; no new events or invented rows. */

import {
  BookOpen,
  CheckCircle2,
  CheckSquare,
  FolderKanban,
  ListChecks,
} from 'lucide-react';
import { formatActivityTimestamp } from './dashboardHelpers.js';

const ACTIVITY_ICONS = {
  'plan-created': BookOpen,
  'skill-completed': CheckCircle2,
  'topic-completed': ListChecks,
  'task-created': CheckSquare,
  'task-completed': CheckCircle2,
  'resource-completed': BookOpen,
  'project-created': FolderKanban,
  'project-completed': CheckCircle2,
};

export function RecentActivitySection({ activity }) {
  return (
    <section aria-labelledby="dashboard-recent-activity-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2
          id="dashboard-recent-activity-heading"
          className="text-lg font-semibold leading-[1.35] text-fg"
        >
          Recent activity
        </h2>
      </div>

      {activity.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-6 text-center">
          <p className="text-sm leading-[1.5] text-fg-muted">No recent activity yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-sm)]">
          {activity.map((entry) => {
            const Icon = ACTIVITY_ICONS[entry.type] ?? CheckCircle2;
            return (
              <li key={entry.id} className="flex items-start gap-3 px-4 py-3.5">
                <Icon
                  size={16}
                  strokeWidth={1.75}
                  className="mt-0.5 shrink-0 text-fg-muted"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm leading-[1.5] text-fg">{entry.label}</p>
                  <p className="mt-0.5 text-xs leading-[1.4] text-fg-muted">
                    {formatActivityTimestamp(entry.timestamp)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
