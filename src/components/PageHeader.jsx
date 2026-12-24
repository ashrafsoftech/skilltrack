/* Consistent page header used at the top of every route: page title and optional description. */

export function PageHeader({ title, subtitle }) {
  return (
    <header className="mb-6">
      <h1 className="text-xl font-bold leading-[1.33] tracking-[-0.02em] text-fg lg:text-2xl">
        {title}
      </h1>
      {subtitle ? <p className="mt-1 text-sm leading-5 text-fg-muted">{subtitle}</p> : null}
    </header>
  );
}
