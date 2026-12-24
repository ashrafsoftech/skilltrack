/* Theme helpers for SkillTrack.
   A theme preference is "system", "light" or "dark".
   The resolved theme is always "light" or "dark" and drives data-theme on <html>. */

export const THEME_PREFERENCES = ['system', 'light', 'dark'];

// Pure function: easy to reason about and unit test.
// System follows the device preference; Light and Dark override it.
export function resolveTheme(preference, systemPrefersDark) {
  if (preference === 'light' || preference === 'dark') {
    return preference;
  }
  return systemPrefersDark ? 'dark' : 'light';
}

// Set the resolved theme on the document root. data-theme switches the CSS tokens
// and color-scheme tells the browser how to draw native controls and scrollbars.
export function applyTheme(resolvedTheme, root = document.documentElement) {
  root.setAttribute('data-theme', resolvedTheme);
  root.style.colorScheme = resolvedTheme;
}
