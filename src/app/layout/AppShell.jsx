/* Application shell: sidebar, top bar, storage notice, main content and the
   mobile drawer. The background is made inert while the mobile drawer is open. */

import { useRef } from 'react';
import { useAppStore } from '../../store/useAppStore.js';
import { MobileNav } from './MobileNav.jsx';
import { Sidebar } from './Sidebar.jsx';
import { StorageNotice } from './StorageNotice.jsx';
import { TopBar } from './TopBar.jsx';

export function AppShell({ children }) {
  const isMobileNavOpen = useAppStore((state) => state.isMobileNavOpen);
  const menuButtonRef = useRef(null);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main-content');
          if (main) {
            main.focus();
            main.scrollIntoView({ block: 'start' });
          }
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-[var(--radius-md)] focus:border focus:border-border-strong focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-fg focus:shadow-[var(--shadow-hover)] focus:outline-2 focus:outline-offset-2 focus:outline-primary"
      >
        Skip to main content
      </a>
      <div
        data-testid="app-shell-content"
        inert={isMobileNavOpen ? true : undefined}
        className="flex min-h-screen"
      >
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar menuButtonRef={menuButtonRef} />
          <StorageNotice />
          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1184px] flex-1 px-4 py-5 outline-none lg:px-8 lg:py-8"
          >
            {children}
          </main>
        </div>
      </div>
      <MobileNav menuButtonRef={menuButtonRef} />
    </div>
  );
}
