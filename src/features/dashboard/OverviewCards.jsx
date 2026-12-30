/* Four real-data overview cards for Dashboard (Phase 4 DESIGN.md 2A.2). */

import { AlertCircle, BookOpen, CheckSquare, FolderKanban } from 'lucide-react';

const CARD_TONES = {
  neutral: 'border-border',
  danger: 'border-danger',
};

export function OverviewCards({ activePlansCount, pendingTasksCount, overdueTasksCount, activeProjectsCount }) {
  const cards = [
    { label: 'Active learning plans', value: activePlansCount, Icon: BookOpen, tone: 'neutral' },
    { label: 'Pending tasks', value: pendingTasksCount, Icon: CheckSquare, tone: 'neutral' },
    {
      label: 'Overdue tasks',
      value: overdueTasksCount,
      Icon: overdueTasksCount > 0 ? AlertCircle : CheckSquare,
      tone: overdueTasksCount > 0 ? 'danger' : 'neutral',
      note: overdueTasksCount > 0 ? 'Needs attention' : null,
    },
    { label: 'Active projects', value: activeProjectsCount, Icon: FolderKanban, tone: 'neutral' },
  ];

  return (
    <section aria-label="Key learning statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {cards.map(({ label, value, Icon, tone, note }) => (
        <div
          key={label}
          role="group"
          aria-label={label}
          className={`rounded-[var(--radius-lg)] border bg-surface p-4 shadow-[var(--shadow-sm)] lg:p-5 ${
            CARD_TONES[tone] ?? CARD_TONES.neutral
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-medium leading-[1.4] text-fg-muted">{label}</p>
            <Icon
              size={20}
              strokeWidth={1.75}
              className={`shrink-0 ${tone === 'danger' ? 'text-danger' : 'text-fg-muted'}`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`mt-2 text-2xl font-bold leading-none tabular-nums lg:text-[28px] ${
              tone === 'danger' ? 'text-danger' : 'text-fg'
            }`}
          >
            {value}
          </p>
          {note ? <p className="mt-2 text-xs font-medium text-danger">{note}</p> : null}
        </div>
      ))}
    </section>
  );
}
