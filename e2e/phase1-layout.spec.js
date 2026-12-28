/* Playwright tests: the three new Phase 1 pages have no console errors or
   horizontal overflow at 1440px and 390px in Light and Dark with real data. */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './routes.mjs';
import { addFrontendRoadmapAndOpenPlan, expandSkill } from './helpers.mjs';

for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
  for (const colorScheme of ['light', 'dark']) {
    test(`Phase 1 pages have no overflow or console errors at ${viewportName} in ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme });

      const errors = [];
      page.on('console', (message) => {
        if (message.type() === 'error') {
          errors.push(message.text());
        }
      });
      page.on('pageerror', (error) => errors.push(error.message));

      const planId = await addFrontendRoadmapAndOpenPlan(page);
      await expandSkill(page, 'HTML & CSS Fundamentals');

      const routes = [
        '/learning',
        '/roadmaps',
        '/roadmaps/frontend-development',
        `/learning/${planId}`,
      ];

      for (const route of routes) {
        await page.goto(route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const sizes = await page.evaluate(() => ({
          documentWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          viewportWidth: window.innerWidth,
        }));
        expect(sizes.documentWidth, `${route} document width`).toBeLessThanOrEqual(
          sizes.viewportWidth
        );
        expect(sizes.bodyWidth, `${route} body width`).toBeLessThanOrEqual(sizes.viewportWidth);
      }

      expect(errors).toEqual([]);
    });
  }
}
