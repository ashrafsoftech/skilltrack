/* Application root: keeps the document theme in sync and provides the router. */

import { useEffect } from 'react';
import { BrowserRouter } from 'react-router';
import { applyTheme, resolveTheme } from '../lib/theme.js';
import { useAppStore } from '../store/useAppStore.js';
import { AppShell } from './layout/AppShell.jsx';
import { AppRoutes } from './routes.jsx';

export function App() {
  const themePreference = useAppStore((state) => state.data.settings.theme);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const syncTheme = () => {
      applyTheme(resolveTheme(themePreference, mediaQuery.matches));
    };

    // Apply the current preference as soon as it changes.
    syncTheme();

    // While System is selected, follow device changes live.
    // A manual Light or Dark choice overrides the device preference.
    if (themePreference !== 'system') {
      return undefined;
    }
    mediaQuery.addEventListener('change', syncTheme);
    return () => mediaQuery.removeEventListener('change', syncTheme);
  }, [themePreference]);

  return (
    <BrowserRouter>
      <AppShell>
        <AppRoutes />
      </AppShell>
    </BrowserRouter>
  );
}
