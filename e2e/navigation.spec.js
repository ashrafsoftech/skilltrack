/* Playwright tests: every route loads, desktop and mobile navigation work,
   there is no horizontal overflow at 1440px or 390px in Light and Dark,
   and no console errors appear on any route. */

import { expect, test } from '@playwright/test';
import { PAGES, VIEWPORTS } from './routes.mjs';

function trackConsoleErrors(page) {
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('pageerror', (error) => {
    errors.push(error.message);
  });
  return errors;
}

test.describe('desktop routes at 1440px', () => {
  for (const item of PAGES) {
    test(`loads ${item.name} with no console errors`, async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      const errors = trackConsoleErrors(page);

      await page.goto(item.path);

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.title);
      await expect(page.getByRole('complementary')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeHidden();
      expect(errors).toEqual([]);
    });
  }
});

test.describe('mobile routes at 390px', () => {
  for (const item of PAGES) {
    test(`loads ${item.name} with no console errors`, async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.mobile);
      const errors = trackConsoleErrors(page);

      await page.goto(item.path);

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.title);
      await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();
      await expect(page.getByRole('complementary')).toBeHidden();
      expect(errors).toEqual([]);
    });
  }
});

test('desktop sidebar navigates between all pages', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  await page.goto('/');

  const sidebar = page.getByRole('complementary');
  const destinations = [
    { label: 'My Learning', path: '/learning', title: 'My Learning' },
    { label: 'Explore Roadmaps', path: '/roadmaps', title: 'Explore Roadmaps' },
    { label: 'My Tasks', path: '/tasks', title: 'My Tasks' },
    { label: 'My Projects', path: '/projects', title: 'My Projects' },
    { label: 'Progress', path: '/progress', title: 'Progress' },
    { label: 'Achievements', path: '/achievements', title: 'Achievements' },
    { label: 'Profile & Settings', path: '/settings', title: 'Profile & Settings' },
    { label: 'Dashboard', path: '/', title: 'Dashboard' },
  ];

  for (const destination of destinations) {
    await sidebar.getByRole('link', { name: destination.label }).click();
    await expect(page).toHaveURL(new RegExp(`${destination.path.replace('/', '\\/')}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(destination.title);
    await expect(sidebar.getByRole('link', { name: destination.label })).toHaveAttribute(
      'aria-current',
      'page'
    );
  }
});

test('detail routes show breadcrumb page context and keep the parent nav item active', async ({
  page,
}) => {
  await page.setViewportSize(VIEWPORTS.desktop);

  const cases = [
    {
      path: '/learning/sample-plan',
      parent: 'My Learning',
      title: 'Learning Details',
    },
    {
      path: '/roadmaps/sample-roadmap',
      parent: 'Explore Roadmaps',
      title: 'Roadmap Preview',
    },
    {
      path: '/projects/sample-project',
      parent: 'My Projects',
      title: 'Project',
    },
  ];

  for (const item of cases) {
    await page.goto(item.path);
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(breadcrumb).toContainText(item.parent);
    await expect(breadcrumb).toContainText(item.title);
    await expect(
      page.getByRole('complementary').getByRole('link', { name: item.parent })
    ).toHaveAttribute('aria-current', 'page');
  }
});

test('not found page links back to the dashboard', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  await page.goto('/missing-page');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page Not Found');
  await page.getByRole('link', { name: 'Back to Dashboard' }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard');
});

for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
  for (const colorScheme of ['light', 'dark']) {
    test(`no horizontal overflow at ${viewportName} in ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme });

      for (const item of PAGES) {
        await page.goto(item.path);
        const sizes = await page.evaluate(() => ({
          documentWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          viewportWidth: window.innerWidth,
        }));
        expect(sizes.documentWidth, `${item.path} document width`).toBeLessThanOrEqual(
          sizes.viewportWidth
        );
        expect(sizes.bodyWidth, `${item.path} body width`).toBeLessThanOrEqual(
          sizes.viewportWidth
        );
      }
    });
  }
}
