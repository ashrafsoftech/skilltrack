/* Phase 4 capture script for SkillTrack.
   Captures every route with real Phase 4 content at 1440px and 390px in Light
   and Dark into captures/phase-4/<theme>/<viewport>/<page>.png.

   For each theme/viewport it seeds only the theme preference, then creates
   real data through the UI (roadmap plan, completed skill, completed plan,
   projects, pending/completed/overdue tasks). Run with the dev server running:
     npm run capture:phase4
   Optional first argument: a different base URL. */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PAGES, VIEWPORTS } from './routes.mjs';
import { createDefaultData } from '../src/storage/defaults.js';
import { createPhase4Data } from './phase4-data.mjs';

const baseUrl = process.argv[2] || 'http://localhost:5173';
const outputRoot = path.join(process.cwd(), 'captures', 'phase-4');

async function seedThemePreference(context, theme) {
  const data = createDefaultData();
  data.settings.theme = theme;
  const seedPage = await context.newPage();
  await seedPage.route('**/__seed', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body></body></html>' })
  );
  await seedPage.goto(`${baseUrl}/__seed`);
  await seedPage.evaluate(
    ({ themeName, savedData }) => {
      window.localStorage.setItem('skilltrack:theme', themeName);
      window.localStorage.setItem(
        'skilltrack:v1',
        JSON.stringify({ schemaVersion: 1, data: savedData })
      );
    },
    { themeName: theme, savedData: data }
  );
  await seedPage.close();
}

const browser = await chromium.launch();
try {
  for (const theme of ['light', 'dark']) {
    for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
      const context = await browser.newContext({ viewport, colorScheme: theme });
      await seedThemePreference(context, theme);
      const page = await context.newPage();
      const { planId, projectId } = await createPhase4Data(page, baseUrl);

      const dir = path.join(outputRoot, theme, viewportName);
      fs.mkdirSync(dir, { recursive: true });

      for (const item of PAGES) {
        let routePath = item.path;
        if (item.name === 'learning-details') {
          routePath = `/learning/${planId}`;
        } else if (item.name === 'roadmap-preview') {
          routePath = '/roadmaps/frontend-development';
        } else if (item.name === 'project') {
          routePath = `/projects/${projectId}`;
        }
        await page.goto(baseUrl + routePath, { waitUntil: 'networkidle' });
        if (item.name === 'learning-details') {
          const toggle = page.getByRole('button', {
            name: 'Show topics for HTML & CSS Fundamentals',
          });
          if (await toggle.isVisible()) await toggle.click();
        }
        await page.screenshot({ path: path.join(dir, `${item.name}.png`), fullPage: true });
        console.log(`saved ${theme}/${viewportName}/${item.name}.png`);
      }

      await context.close();
    }
  }
} finally {
  await browser.close();
}
