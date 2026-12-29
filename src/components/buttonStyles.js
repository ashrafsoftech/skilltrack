/* Shared button styling used by Button and ButtonLink. */

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

  const sizes = {
    md: 'h-11 px-4 lg:h-10',
    sm: 'h-10 px-3 lg:h-9',
    card: 'h-11 px-2 lg:h-10',
    icon: 'h-10 w-10 lg:h-8 lg:w-8',
    xs: 'h-10 w-10 lg:h-7 lg:w-7',
  };

  const variants = {
    primary: 'bg-primary text-primary-fg hover:bg-primary-hover focus-visible:outline-primary',
    secondary:
      'border border-border-strong bg-surface text-fg hover:bg-surface-muted focus-visible:outline-primary',
    ghost: 'text-fg-muted hover:bg-surface-muted hover:text-fg focus-visible:outline-primary',
    danger: 'bg-danger text-primary-fg hover:opacity-90 focus-visible:outline-danger',
    dangerGhost: 'text-danger hover:bg-danger-subtle focus-visible:outline-danger',
    dangerOutline:
      'border border-border bg-transparent text-danger hover:border-danger hover:bg-danger-subtle focus-visible:outline-danger',
    dangerIcon:
      'text-fg-muted hover:bg-danger-subtle hover:text-danger focus-visible:outline-danger',
  };

  return [
    base,
    sizes[size] ?? sizes.md,
    variants[variant] ?? variants.primary,
    className,
  ]
    .filter(Boolean)
    .join(' ');
}
