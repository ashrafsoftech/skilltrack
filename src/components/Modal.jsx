/* Accessible modal dialog shell (DESIGN.md sections 7.4 and 8).
   Uses the same pattern as the Phase 0 mobile drawer: role="dialog",
   aria-modal, focus trap, Escape/backdrop close, focus restoration, and the
   background is inert while the dialog is open. Rendered in a portal so it sits
   above the app shell. */

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer = null,
  maxWidthClass = 'max-w-[480px]',
  initialFocusRef = null,
}) {
  const titleId = useId();
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const root = document.getElementById('root');
        if (root) {
          root.inert = false;
        }
        previousFocusRef.current?.focus?.();
        previousFocusRef.current = null;
      }
      return undefined;
    }

    wasOpenRef.current = true;
    previousFocusRef.current = document.activeElement;
    const root = document.getElementById('root');
    if (root) {
      root.inert = true;
    }

    // Focus the requested element, otherwise the close button.
    const panel = panelRef.current;
    if (panel && !panel.contains(document.activeElement)) {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
      } else {
        closeButtonRef.current?.focus();
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }
      const currentPanel = panelRef.current;
      if (!currentPanel) {
        return;
      }
      const focusable = Array.from(currentPanel.querySelectorAll(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !currentPanel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !currentPanel.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, initialFocusRef]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        data-testid="modal-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--overlay)]"
      />
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`modal-panel relative z-10 w-full ${maxWidthClass} rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-[var(--shadow-hover)]`}
        >
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-lg font-semibold leading-[1.35] text-fg">
              {title}
            </h2>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-fg-muted hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:h-8 lg:w-8"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4">{children}</div>
          {footer ? (
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}
