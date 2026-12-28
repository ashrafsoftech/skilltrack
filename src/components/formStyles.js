/* Shared form control classes and aria helpers. */

// Shared input styling from DESIGN.md section 7.3.
export function fieldControlClasses(hasError) {
  return [
    'w-full rounded-[var(--radius-md)] border bg-surface px-3 text-sm text-fg placeholder:text-fg-muted/70 transition-colors',
    'focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary-subtle',
    hasError ? 'border-danger' : 'border-border-strong',
  ].join(' ');
}

// Build the aria-describedby value pointing at the hint and/or error ids.
export function describedBy(id, error, hint) {
  const ids = [];
  if (hint) {
    ids.push(`${id}-hint`);
  }
  if (error) {
    ids.push(`${id}-error`);
  }
  return ids.length > 0 ? ids.join(' ') : undefined;
}
