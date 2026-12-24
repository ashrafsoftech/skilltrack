/* Playwright tests: theme selection persists, System follows the emulated
   device preference including live changes, and the pre-paint script sets
   data-theme before application JavaScript runs. */

import { expect, test } from '@playwright/test';

test.describe('theme behaviour', () => {
  test('System is the default and follows live device preference changes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/settings');

    const html = page.locator('html');
    const systemOption = page.getByRole('radio', { name: 'System' });

    await expect(systemOption).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByRole('radio', { name: 'Light' })).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByRole('radio', { name: 'Dark' })).toHaveAttribute('aria-checked', 'false');
    await expect(html).toHaveAttribute('data-theme', 'light');

    // Live device preference change while System is selected.
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect
      .poll(() => page.evaluate(() => document.documentElement.style.colorScheme))
      .toBe('dark');

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');
  });

  test('manual Dark overrides System and persists after reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/settings');

    await page.getByRole('radio', { name: 'Dark' }).click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('radio', { name: 'Dark' })).toHaveAttribute('aria-checked', 'true');
    await expect
      .poll(() => page.evaluate(() => window.localStorage.getItem('skilltrack:theme')))
      .toBe('dark');
    await expect
      .poll(() =>
        page.evaluate(() => {
          const raw = window.localStorage.getItem('skilltrack:v1');
          return raw ? JSON.parse(raw).data.settings.theme : null;
        })
      )
      .toBe('dark');

    // Device preference changes do not override manual Dark.
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('radio', { name: 'Dark' })).toHaveAttribute('aria-checked', 'true');
  });

  test('manual Light overrides a dark device preference and persists after reload', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/settings');

    await page.getByRole('radio', { name: 'Light' }).click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('radio', { name: 'Light' })).toHaveAttribute('aria-checked', 'true');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('radio', { name: 'Light' })).toHaveAttribute('aria-checked', 'true');
  });

  test('theme radio group supports arrow keys', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/settings');

    await page.getByRole('radio', { name: 'System' }).focus();
    await page.keyboard.press('ArrowLeft');

    await expect(page.getByRole('radio', { name: 'Dark' })).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByRole('radio', { name: 'Dark' })).toBeFocused();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'System' })).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});

// Loads the page with the app's module script blocked, so only the inline
// pre-paint script runs. The root element must already have the right theme.
async function openWithoutAppJavaScript(page, { mirror, colorScheme }) {
  await page.emulateMedia({ colorScheme });
  if (mirror !== undefined) {
    await page.addInitScript((value) => {
      try {
        window.localStorage.setItem('skilltrack:theme', value);
      } catch {
        // Storage blocked in this scenario.
      }
    }, mirror);
  }
  await page.route('**/src/main.jsx*', (route) => route.abort());
  await page.goto('/settings', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#root')).toBeEmpty();
}

test.describe('pre-paint theme before application JavaScript runs', () => {
  test('uses the Light mirror even when the device prefers dark', async ({ page }) => {
    await openWithoutAppJavaScript(page, { mirror: 'light', colorScheme: 'dark' });

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => document.documentElement.style.colorScheme)).toBe('light');
  });

  test('uses the Dark mirror even when the device prefers light', async ({ page }) => {
    await openWithoutAppJavaScript(page, { mirror: 'dark', colorScheme: 'light' });

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => document.documentElement.style.colorScheme)).toBe('dark');
  });

  test('System mirror follows the device preference', async ({ page }) => {
    await openWithoutAppJavaScript(page, { mirror: 'system', colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('falls back to System when no mirror exists', async ({ page }) => {
    await openWithoutAppJavaScript(page, { colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('falls back to System when the mirror value is invalid', async ({ page }) => {
    await openWithoutAppJavaScript(page, { mirror: 'purple', colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('falls back safely to System when localStorage itself throws', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('Storage blocked', 'SecurityError');
        },
      });
    });

    await openWithoutAppJavaScript(page, { colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
