/* Phase 1 review capture script (owner-approved substitution for shoot.mjs).
   shoot.mjs starts a fresh browser context with no saved data, so it cannot show
   a real Learning Details page. This script uses the project's Playwright to:
     1. add the Frontend Development roadmap through the real UI,
     2. open the resulting plan on /learning/:planId,
     3. expand the first skill ("HTML & CSS Fundamentals") to show topics,
     4. save full-page screenshots as screenshots/desktop.png (1440px) and
        screenshots/mobile.png (390px) in the default System theme (Light in
        headless Chromium).
   Only those two files are written into screenshots/.

   Run with the dev server already running on http://localhost:5173:
     npm run capture:review
   Optional first argument: a different base URL. */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const baseUrl = process.argv[2] || 'http://localhost:5173';
const outputDir = path.join(process.cwd(), 'screenshots');

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto(`${baseUrl}/roadmaps`, { waitUntil: 'networkidle' });
  const card = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Frontend Development' }) });
  await card.getByRole('button', { name: 'Add to My Learning' }).click();
  await page.getByText('Added “Frontend Development” to My Learning.').waitFor();

  const plan = await page.evaluate(() => {
    const saved = JSON.parse(window.localStorage.getItem('skilltrack:v1')).data;
    return saved.plans.find((item) => item.sourceRoadmapId === 'frontend-development');
  });
  const planUrl = `${baseUrl}/learning/${plan.id}`;

  fs.mkdirSync(outputDir, { recursive: true });

  // Desktop capture.
  await page.goto(planUrl, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { level: 1, name: 'Frontend Development' }).waitFor();
  await page.getByRole('button', { name: 'Show topics for HTML & CSS Fundamentals' }).click();
  const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  await page.screenshot({ path: path.join(outputDir, 'desktop.png'), fullPage: true });
  console.log('saved screenshots/desktop.png');

  // Mobile capture (reload resets expanded state, so expand the same skill again).
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(planUrl, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { level: 1, name: 'Frontend Development' }).waitFor();
  await page.getByRole('button', { name: 'Show topics for HTML & CSS Fundamentals' }).click();
  await page.screenshot({ path: path.join(outputDir, 'mobile.png'), fullPage: true });
  console.log('saved screenshots/mobile.png');

  console.log(
    JSON.stringify({
      planId: plan.id,
      planTitle: plan.title,
      startDate: plan.startDate,
      targetDate: plan.targetDate,
      status: plan.status,
      resolvedTheme: theme,
    })
  );

  await context.close();
} finally {
  await browser.close();
}
