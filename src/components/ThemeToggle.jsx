/* Light/Dark theme toggle for the top bar (DESIGN.md sections 2 and 3).
   It is a real control: it sets the manual Light or Dark preference using the
   existing theme action. System remains the default until the user chooses. */

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { resolveTheme } from '../lib/theme.js';
import { useAppStore } from '../store/useAppStore.js';

export function ThemeToggle() {
  const preference = useAppStore((state) => state.data.settings.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => setSystemPrefersDark(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const resolvedTheme = resolveTheme(preference, systemPrefersDark);
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
  const label = nextTheme === 'dark' ? 'Switch to dark theme' : 'Switch to light theme';
  const Icon = resolvedTheme === 'dark' ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-fg-muted hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
