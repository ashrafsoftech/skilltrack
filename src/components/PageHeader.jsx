/* Consistent page header used at the top of every route: page title, optional
   description and optional actions (Phase 1 page header row). */

export function PageHeader({ title, subtitle, actions = null }) {
  return (
    <header className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold leading-[1.25] tracking-[-0.02em] text-fg lg:text-[28px]">
          {title}
        </h1>
        {subtitle ? <p className="mt-1 text-sm leading-5 text-fg-muted">{subtitle}</p> : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">{actions}</div>
      ) : null}
    </header>
  );
}
