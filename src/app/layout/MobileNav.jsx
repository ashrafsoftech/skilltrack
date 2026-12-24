/* Mobile slide-in navigation drawer.
   Behaves as an accessible modal dialog (DESIGN.md section 3):
   accessible name, focus moves inside on open, Tab and Shift+Tab wrap inside,
   Escape, backdrop click and link clicks close it, and focus returns to the
   top bar menu button after closing. AppShell makes the background inert. */

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';
import { BrandMark } from './BrandMark.jsx';
import { NavLinks } from './NavLinks.jsx';

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MobileNav({ menuButtonRef }) {
  const isOpen = useAppStore((state) => state.isMobileNavOpen);
  const closeMobileNav = useAppStore((state) => state.closeMobileNav);
  const closeButtonRef = useRef(null);
  const panelRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      // Closing: return focus to the menu button that opened the drawer.
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return undefined;
    }

    wasOpenRef.current = true;
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileNav();
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }

      const panel = panelRef.current;
      if (!panel) {
        return;
      }
      const focusable = Array.from(panel.querySelectorAll(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      // Wrap from the last item forward to the first, and from the first backward to the last.
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeMobileNav, menuButtonRef]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        data-testid="mobile-nav-backdrop"
        aria-hidden="true"
        onClick={closeMobileNav}
        className="fixed inset-0 z-40 bg-[var(--overlay)] lg:hidden"
      />
      <div
        ref={panelRef}
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className="drawer-panel fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col border-r border-border bg-surface lg:hidden"
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <BrandMark />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeMobileNav}
            aria-label="Close navigation menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-fg hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <nav
          aria-label="Mobile navigation"
          className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
        >
          <NavLinks mobile onNavigate={closeMobileNav} />
        </nav>
      </div>
    </>
  );
}
