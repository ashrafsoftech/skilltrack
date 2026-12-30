/* Progress page summary cards (Phase 4 DESIGN.md 2B.2). */

export function ProgressSummaryCards({
  completedPlansCount,
  activePlansCount,
  completedSkillsCount,
  completedTasksCount,
}) {
  const cards = [
    { label: 'Completed plans', value: completedPlansCount },
    { label: 'Active plans', value: activePlansCount },
    { label: 'Completed skills', value: completedSkillsCount },
    {
      label: 'Completed tasks',
      value: completedTasksCount,
      note: 'All time (incl. projects)',
    },
  ];

  return (
    <section aria-label="Progress summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          role="group"
          aria-label={card.label}
          className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-sm)] lg:p-5"
        >
          <p className="text-[13px] font-medium leading-[1.4] text-fg-muted">{card.label}</p>
          <p className="mt-2 text-2xl font-bold leading-none tabular-nums text-fg lg:text-[28px]">
            {card.value}
          </p>
          {card.note ? (
            <p className="mt-2 text-xs leading-[1.4] text-fg-muted">{card.note}</p>
          ) : null}
        </div>
      ))}
    </section>
  );
}
