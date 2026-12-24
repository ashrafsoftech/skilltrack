/* Playwright tests for corrupted, unavailable and newer-version storage states. */

import { expect, test } from '@playwright/test';

// Seeds localStorage once from a tiny same-origin page, without loading the app.
// This avoids re-seeding on every later navigation, which would hide accidental writes.
async function seedStorageOnce(context, baseURL, entries) {
  const seedPage = await context.newPage();
  await seedPage.route('**/__seed', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html><body></body></html>',
    })
  );
  await seedPage.goto(`${baseURL}/__seed`);
  await seedPage.evaluate((items) => {
    for (const [key, value] of Object.entries(items)) {
      window.localStorage.setItem(key, value);
    }
  }, entries);
  await seedPage.close();
}

test('corrupted data shows a recovery notice, keeps a backup and still loads', async ({
  page,
  context,
  baseURL,
}) => {
  const raw = '{this is not valid json';
  await seedStorageOnce(context, baseURL, { 'skilltrack:v1': raw });

  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard');
  await expect(page.getByText('Saved data could not be read')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.localStorage.getItem('skilltrack:v1:backup')))
    .toBe(raw);
  // The unreadable original is left alone until a new save happens.
  expect(await page.evaluate(() => window.localStorage.getItem('skilltrack:v1'))).toBe(raw);

  // The recovery notice can be dismissed.
  await page.getByRole('button', { name: 'Dismiss notice' }).click();
  await expect(page.getByText('Saved data could not be read')).toBeHidden();

  // Saving still works after a successful backup.
  await page.goto('/settings');
  await page.getByRole('radio', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect
    .poll(() => page.evaluate(() => window.localStorage.getItem('skilltrack:v1')))
    .not.toBe(raw);
  const saved = await page.evaluate(() => JSON.parse(window.localStorage.getItem('skilltrack:v1')));
  expect(saved.schemaVersion).toBe(1);
  expect(saved.data.settings.theme).toBe('dark');
  expect(await page.evaluate(() => window.localStorage.getItem('skilltrack:v1:backup'))).toBe(raw);
});

test('unavailable storage (throwing localStorage getter) shows the warning and never writes', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.__storageWrites = 0;
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function patchedSetItem(...args) {
      window.__storageWrites += 1;
      return originalSetItem.apply(this, args);
    };
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    });
  });

  await page.goto('/settings');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Profile & Settings');
  await expect(
    page.getByText('Browser storage is unavailable — saving is paused')
  ).toBeVisible();

  // The app works in memory only.
  await page.getByRole('radio', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(
    page.getByText('Browser storage is unavailable — saving is paused')
  ).toBeVisible();

  // No write was attempted, including on page close.
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')));
  expect(await page.evaluate(() => window.__storageWrites)).toBe(0);
});

test('newer-version data shows its warning and stays byte-for-byte unchanged', async ({
  page,
  context,
  baseURL,
}) => {
  const rawNewer = '{ "schemaVersion": 99, "data": { "future": true } }';
  const mirror = 'dark';
  await seedStorageOnce(context, baseURL, {
    'skilltrack:v1': rawNewer,
    'skilltrack:theme': mirror,
  });

  await page.goto('/settings');

  await expect(page.getByText('Newer data found — saving is paused')).toBeVisible();

  // Interactions work in memory but nothing is written.
  await page.getByRole('radio', { name: 'Light' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByText('Newer data found — saving is paused')).toBeVisible();

  expect(await page.evaluate(() => window.localStorage.getItem('skilltrack:v1'))).toBe(rawNewer);
  expect(await page.evaluate(() => window.localStorage.getItem('skilltrack:theme'))).toBe(mirror);
  expect(
    await page.evaluate(() => window.localStorage.getItem('skilltrack:v1:backup'))
  ).toBeNull();

  // Page-close save through the pagehide event writes nothing.
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')));
  expect(await page.evaluate(() => window.localStorage.getItem('skilltrack:v1'))).toBe(rawNewer);
  expect(await page.evaluate(() => window.localStorage.getItem('skilltrack:theme'))).toBe(mirror);

  // Closing the real page and reopening it in the same browser still writes nothing.
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('/settings');
  await expect(reopened.getByText('Newer data found — saving is paused')).toBeVisible();
  expect(await reopened.evaluate(() => window.localStorage.getItem('skilltrack:v1'))).toBe(
    rawNewer
  );
  expect(await reopened.evaluate(() => window.localStorage.getItem('skilltrack:theme'))).toBe(
    mirror
  );
  expect(
    await reopened.evaluate(() => window.localStorage.getItem('skilltrack:v1:backup'))
  ).toBeNull();
});
