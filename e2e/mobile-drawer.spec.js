/* Playwright tests for the mobile navigation drawer at 390px.
   It must behave as an accessible modal dialog: accessible name, focus moved
   inside, Tab and Shift+Tab trapped, background inert, Escape/backdrop/link
   closing, and focus restored to the menu button. */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './routes.mjs';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.mobile);
  await page.goto('/');
});

function menuButton(page) {
  return page.getByRole('button', { name: 'Open navigation menu' });
}

function drawer(page) {
  return page.getByRole('dialog', { name: 'Navigation menu' });
}

async function openDrawerWithKeyboard(page) {
  await menuButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(drawer(page)).toBeVisible();
}

async function expectFocusInsideDrawer(page) {
  const inside = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    return Boolean(dialog && dialog.contains(document.activeElement));
  });
  expect(inside).toBe(true);
}

test('opens from the keyboard as a named modal dialog and moves focus inside', async ({ page }) => {
  const button = menuButton(page);
  await expect(button).toHaveAttribute('aria-expanded', 'false');

  await openDrawerWithKeyboard(page);

  await expect(drawer(page)).toHaveAttribute('aria-modal', 'true');
  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expectFocusInsideDrawer(page);
});

test('makes the background inert and traps Tab and Shift+Tab inside the drawer', async ({
  page,
}) => {
  await openDrawerWithKeyboard(page);

  const shellInert = await page.evaluate(
    () => document.querySelector('[data-testid="app-shell-content"]').inert
  );
  expect(shellInert).toBe(true);

  const closeButton = page.getByRole('button', { name: 'Close navigation menu' });
  const lastLink = drawer(page).getByRole('link', { name: 'Profile & Settings' });

  // Close button is first; Shift+Tab wraps to the last focusable item.
  await expect(closeButton).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(lastLink).toBeFocused();

  // Tab from the last item wraps to the first.
  await page.keyboard.press('Tab');
  await expect(closeButton).toBeFocused();

  // Tab from the first moves to the next link normally.
  await page.keyboard.press('Tab');
  await expect(drawer(page).getByRole('link', { name: 'Dashboard' })).toBeFocused();

  // Many Tab presses never leave the drawer.
  for (let index = 0; index < 16; index += 1) {
    await page.keyboard.press('Tab');
    await expectFocusInsideDrawer(page);
  }
});

test('Escape closes the drawer and returns focus to the menu button', async ({ page }) => {
  await openDrawerWithKeyboard(page);

  await page.keyboard.press('Escape');

  await expect(drawer(page)).toBeHidden();
  await expect(menuButton(page)).toBeFocused();
  const shellInert = await page.evaluate(
    () => document.querySelector('[data-testid="app-shell-content"]').inert
  );
  expect(shellInert).toBe(false);
});

test('backdrop click closes the drawer and returns focus to the menu button', async ({ page }) => {
  await openDrawerWithKeyboard(page);

  // Click the overlay to the right of the 280px drawer panel.
  const backdrop = page.getByTestId('mobile-nav-backdrop');
  await backdrop.click({ position: { x: 360, y: 300 } });

  await expect(drawer(page)).toBeHidden();
  await expect(menuButton(page)).toBeFocused();
});

test('close button closes the drawer and returns focus to the menu button', async ({ page }) => {
  await openDrawerWithKeyboard(page);

  await page.getByRole('button', { name: 'Close navigation menu' }).click();

  await expect(drawer(page)).toBeHidden();
  await expect(menuButton(page)).toBeFocused();
});

test('clicking a navigation link closes the drawer, navigates and restores focus', async ({
  page,
}) => {
  await openDrawerWithKeyboard(page);

  await drawer(page).getByRole('link', { name: 'My Tasks' }).click();

  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('My Tasks');
  await expect(drawer(page)).toBeHidden();
  await expect(menuButton(page)).toBeFocused();
});
