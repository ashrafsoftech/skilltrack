/* Honest placeholder card used by Phase 0 routes.
   It explains what a route will hold in a later phase instead of showing fake data. */

export function PlaceholderCard({ icon: Icon, title, description, action = null, fullWidth = false }) {
  return (
    <section
      className={`${fullWidth ? '' : 'max-w-[640px]'} w-full rounded-[var(--radius-lg)] border border-border bg-surface px-5 py-6 shadow-[var(--shadow-sm)] lg:p-8`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-surface-muted text-primary">
        <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
      </div>
      <p className="mt-4 inline-flex items-center rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium leading-[1.33] text-fg-muted">
        Phase 0 — Placeholder
      </p>
      <h2 className="mt-4 text-base font-semibold leading-[1.4] text-fg lg:text-lg">{title}</h2>
      <p className="mt-2 text-sm leading-[22px] text-fg-muted">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </section>
  );
}
