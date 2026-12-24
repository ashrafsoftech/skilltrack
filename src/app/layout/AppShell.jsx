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
      <div
        data-testid="app-shell-content"
        inert={isMobileNavOpen ? true : undefined}
        className="flex min-h-screen"
      >
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar menuButtonRef={menuButtonRef} />
          <StorageNotice />
          <main className="mx-auto w-full max-w-[1184px] flex-1 px-4 py-5 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
      <MobileNav menuButtonRef={menuButtonRef} />
    </div>
  );
}
