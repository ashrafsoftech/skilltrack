/* Toast feedback message (DESIGN.md 7.4). Fixed bottom-right on desktop and
   bottom-center on mobile; uses a polite live region. */

import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export function Toast({ toast, onDismiss }) {
  const isDanger = toast?.tone === 'danger';
  const Icon = isDanger ? AlertCircle : CheckCircle2;

  // Keep the polite live region mounted even when empty so screen readers
  // reliably announce messages that appear later.
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] mx-auto flex max-w-[360px] justify-center lg:inset-x-auto lg:bottom-6 lg:right-6 lg:mx-0 lg:justify-end"
    >
      {toast ? (
        <div
          className={`pointer-events-auto flex w-full items-start gap-3 rounded-[var(--radius-md)] border border-l-4 border-border bg-surface-elevated px-4 py-3 shadow-[var(--shadow-hover)] ${
            isDanger ? 'border-l-danger' : 'border-l-success'
          }`}
        >
          <Icon
            size={18}
            strokeWidth={1.75}
            className={`mt-0.5 shrink-0 ${isDanger ? 'text-danger' : 'text-success'}`}
            aria-hidden="true"
          />
          <p className="min-w-0 flex-1 text-sm leading-5 text-fg">{toast.message}</p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss message"
            className="-mr-1 -mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-fg-muted hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
