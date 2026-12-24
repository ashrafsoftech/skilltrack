/* Capture script for SkillTrack.
   Captures every Phase 0 route at 1440px and 390px in Light and Dark into
   captures/phase-0/<theme>/<viewport>/<page>.png.
   These full captures are separate from screenshots/, which holds only the
   two-image Gemini review set written by the global shoot.mjs script.

   Run with the dev server already running on http://localhost:5173:
     npm run capture
   Optional first argument: a different base URL. */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PAGES, VIEWPORTS } from './routes.mjs';
import { createDefaultData } from '../src/storage/defaults.js';

const baseUrl = process.argv[2] || 'http://localhost:5173';
const outputRoot = path.join(process.cwd(), 'captures', 'phase-0');

function makeData(theme) {
  const data = createDefaultData();
  data.settings.theme = theme;
  return data;
}

const browser = await chromium.launch();
try {
  for (const theme of ['light', 'dark']) {
    for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
      const context = await browser.newContext({ viewport, colorScheme: theme });
      // Seed the saved data and the pre-paint theme mirror for this theme.
      await context.addInitScript(
        ({ themeName, savedData }) => {
          try {
            window.localStorage.setItem('skilltrack:theme', themeName);
            window.localStorage.setItem(
              'skilltrack:v1',
              JSON.stringify({ schemaVersion: 1, data: savedData })
            );
          } catch {
            // Ignore seeding errors; captures should still run.
          }
        },
        { themeName: theme, savedData: makeData(theme) }
      );

      const page = await context.newPage();
      const dir = path.join(outputRoot, theme, viewportName);
      fs.mkdirSync(dir, { recursive: true });

      for (const item of PAGES) {
        await page.goto(baseUrl + item.path, { waitUntil: 'networkidle' });
        await page.screenshot({ path: path.join(dir, `${item.name}.png`), fullPage: true });
        console.log(`saved ${theme}/${viewportName}/${item.name}.png`);
      }

      await context.close();
    }
  }
} finally {
  await browser.close();
}
