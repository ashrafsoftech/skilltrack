/* Centered empty-state card (DESIGN.md section 2.1 / icons section 9). */

export function EmptyState({ icon: Icon, title, description, children = null, className = '' }) {
  return (
    <div
      className={`mx-auto flex w-full max-w-[480px] flex-col items-center rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-10 text-center shadow-[var(--shadow-sm)] ${className}`}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-fg-muted">
        <Icon size={40} strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-lg font-semibold leading-[1.3] text-fg lg:text-xl">{title}</h2>
      {description ? (
        <p className="mt-2 max-w-sm text-sm leading-[1.5] text-fg-muted">{description}</p>
      ) : null}
      {children ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div>
      ) : null}
    </div>
  );
}
