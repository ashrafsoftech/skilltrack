/* Phase 4 review capture script (P4-D12 two submissions per round).
   Submission A: / (Dashboard) at 1440px and 390px.
   Submission B: /progress (Progress) at 1440px and 390px.
   Real data is created through the UI; default System theme resolves to Light.
   Before each submission screenshots/ is cleared so it contains only
   desktop.png and mobile.png.

   Usage (dev server running):
     npm run capture:review:phase4 -- A
     npm run capture:review:phase4 -- B */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { createPhase4Data } from './phase4-data.mjs';

const submission = (process.argv[2] || 'A').toUpperCase();
const baseUrl = process.argv[3] || 'http://localhost:5173';
const outputDir = path.join(process.cwd(), 'screenshots');

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const { planId, projectId, completedPlanId } = await createPhase4Data(page, baseUrl);

  fs.mkdirSync(outputDir, { recursive: true });
  for (const file of fs.readdirSync(outputDir)) {
    if (file.endsWith('.png')) {
      fs.rmSync(path.join(outputDir, file));
    }
  }

  const targetUrl = submission === 'A' ? `${baseUrl}/` : `${baseUrl}/progress`;
  await page.goto(targetUrl, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.screenshot({ path: path.join(outputDir, 'desktop.png'), fullPage: true });
  console.log(`saved screenshots/desktop.png for submission ${submission}`);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(targetUrl, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.screenshot({ path: path.join(outputDir, 'mobile.png'), fullPage: true });
  console.log(`saved screenshots/mobile.png for submission ${submission}`);

  console.log(
    JSON.stringify({
      submission,
      planId,
      completedPlanId,
      projectId,
      weeklyGoalTarget: 5,
      completedWeeklyLearningTasks: ['Set up Vite and Tailwind', 'Implement project cards'],
      resolvedTheme: await page.evaluate(() => document.documentElement.getAttribute('data-theme')),
    })
  );

  await context.close();
} finally {
  await browser.close();
}
