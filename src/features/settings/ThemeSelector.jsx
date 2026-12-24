/* Theme preference control for the Settings page (DESIGN.md section 2.6).
   Three radio cards: Light, Dark and System. Arrow keys move between options,
   matching normal radio group keyboard behaviour. */

import { useRef } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

export function ThemeSelector() {
  const theme = useAppStore((state) => state.data.settings.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const buttonRefs = useRef({});

  function handleKeyDown(event, index) {
    let nextIndex = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % THEME_OPTIONS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = THEME_OPTIONS.length - 1;
    }
    if (nextIndex === null) {
      return;
    }
    event.preventDefault();
    const nextOption = THEME_OPTIONS[nextIndex];
    setTheme(nextOption.value);
    buttonRefs.current[nextOption.value]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby="theme-heading"
      className="grid grid-cols-1 gap-2.5 lg:grid-cols-3 lg:gap-3"
    >
      {THEME_OPTIONS.map(({ value, label, Icon }, index) => {
        const isSelected = theme === value;
        return (
          <button
            key={value}
            ref={(element) => {
              buttonRefs.current[value] = element;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => setTheme(value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={[
              'flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-4 py-[14px] text-left text-sm transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              isSelected
                ? 'border-2 border-primary bg-primary-subtle font-semibold text-primary'
                : 'border border-border bg-surface font-medium text-fg hover:border-border-strong hover:bg-surface-muted',
            ].join(' ')}
          >
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
