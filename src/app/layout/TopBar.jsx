/* Top bar: page context on desktop, menu button and page title on mobile
   (DESIGN.md sections 2.2 and 3). Phase 0 intentionally has no search,
   notification or profile controls because those would not do anything yet. */

import { Link, useLocation } from 'react-router';
import { Menu } from 'lucide-react';
import { ThemeToggle } from '../../components/ThemeToggle.jsx';
import { getRouteMatch } from '../routeConfig.js';
import { useAppStore } from '../../store/useAppStore.js';

export function TopBar({ menuButtonRef }) {
  const { pathname } = useLocation();
  const match = getRouteMatch(pathname);
  const isMobileNavOpen = useAppStore((state) => state.isMobileNavOpen);
  const openMobileNav = useAppStore((state) => state.openMobileNav);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface">
      {/* Desktop top bar */}
      <div className="hidden h-16 items-center justify-between px-8 lg:flex">
        {match.parentLabel ? (
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-base font-semibold">
            <Link
              to={match.parentPath}
              className="text-fg-muted hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {match.parentLabel}
            </Link>
            <span className="text-fg-muted" aria-hidden="true">
              /
            </span>
            <span className="text-fg">{match.title}</span>
          </nav>
        ) : (
          <span className="text-base font-semibold text-fg">{match.title}</span>
        )}
        <ThemeToggle />
      </div>

      {/* Mobile top bar */}
      <div className="flex h-14 items-center gap-3 px-4 lg:hidden">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={openMobileNav}
          aria-label="Open navigation menu"
          aria-expanded={isMobileNavOpen}
          aria-controls="mobile-navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-fg hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <span className="min-w-0 flex-1 truncate text-base font-semibold text-fg">
          {match.title}
        </span>
        <ThemeToggle />
      </div>
    </header>
  );
}
