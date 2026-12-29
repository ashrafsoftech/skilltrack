/* Progress bar (DESIGN.md 7.4).
   A null value (no skills yet) renders an explicit empty placeholder, never 0%. */

export function ProgressBar({
  value,
  size = 'sm',
  label = 'Progress',
  emptyLabel = 'No skills yet',
  valueLabel = null,
  showValue = true,
}) {
  const heightClass = size === 'md' ? 'h-2' : 'h-1.5';

  if (value === null || value === undefined) {
    return (
      <div className="flex items-center gap-3">
        <div
          className={`${heightClass} flex-1 rounded-full border border-dashed border-border-strong`}
          aria-hidden="true"
        />
        {showValue ? (
          <span className="shrink-0 text-xs font-medium text-fg-muted">{emptyLabel}</span>
        ) : null}
      </div>
    );
  }

  const percentage = Math.max(0, Math.min(100, Math.round(value)));
  const isComplete = percentage >= 100;

  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className={`${heightClass} flex-1 overflow-hidden rounded-full bg-surface-muted`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${
            isComplete ? 'bg-success' : 'bg-primary'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showValue ? (
        <span className="shrink-0 text-xs font-medium text-fg-muted">
          {valueLabel ?? `${percentage}%`}
        </span>
      ) : null}
    </div>
  );
}
