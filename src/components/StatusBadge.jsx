/* Status pill pairing colour with a text label (and optional icon). */

const TONE_CLASSES = {
  primary: 'bg-primary-subtle text-primary',
  success: 'bg-success-subtle text-success',
  warning: 'bg-warning-subtle text-warning',
  danger: 'bg-danger-subtle text-danger',
  neutral: 'bg-surface-muted text-fg-muted',
};

export function StatusBadge({ tone = 'neutral', icon: Icon = null, children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium leading-[1.3] ${
        TONE_CLASSES[tone] ?? TONE_CLASSES.neutral
      }`}
    >
      {Icon ? <Icon size={14} strokeWidth={1.75} aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  );
}
