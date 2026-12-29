/* Phase 2 capture script for SkillTrack.
   Captures every route with real Phase 2 content at 1440px and 390px in Light
   and Dark into captures/phase-2/<theme>/<viewport>/<page>.png.

   For each theme/viewport it seeds only the theme preference, then creates real
   data through the UI:
   - adds the Frontend Development roadmap,
   - adds plan, skill and topic resources (one completed),
   - adds pending/overdue/upcoming/completed tasks (with priority and links).

   Run with the dev server already running on http://localhost:5173:
     npm run capture:phase2
   Optional first argument: a different base URL. */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PAGES, VIEWPORTS } from './routes.mjs';
import { createDefaultData } from '../src/storage/defaults.js';

const baseUrl = process.argv[2] || 'http://localhost:5173';
const outputRoot = path.join(process.cwd(), 'captures', 'phase-2');

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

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

async function addRoadmapThroughUi(page) {
  await page.goto(`${baseUrl}/roadmaps`, { waitUntil: 'networkidle' });
  const card = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Frontend Development' }) });
  await card.getByRole('button', { name: 'Add to My Learning' }).click();
  await page.getByText('Added “Frontend Development” to My Learning.').waitFor();
  return page.evaluate(() => {
    const saved = JSON.parse(window.localStorage.getItem('skilltrack:v1')).data;
    return saved.plans.find((item) => item.sourceRoadmapId === 'frontend-development').id;
  });
}

async function addResource(page, { title, type, url, description, skill, topic }) {
  await page.getByRole('button', { name: 'Add Resource' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Add Resource' });
  await dialog.getByLabel('Title').fill(title);
  await dialog.getByLabel('Type').selectOption(type);
  if (url) await dialog.getByLabel('URL').fill(url);
  if (description) await dialog.getByLabel('Description').fill(description);
  if (skill) await dialog.getByLabel('Skill').selectOption({ label: skill });
  if (topic) await dialog.getByLabel('Topic').selectOption({ label: topic });
  await dialog.getByRole('button', { name: 'Add Resource' }).click();
  await dialog.waitFor({ state: 'hidden' });
}

async function addTask(page, { title, description, dueDate, priority, opener, plan, skill, topic }) {
  await page.getByRole('button', { name: opener, exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'New Task' });
  await dialog.getByLabel('Title').fill(title);
  if (description) await dialog.getByLabel('Description').fill(description);
  if (dueDate) await dialog.getByLabel('Due date').fill(dueDate);
  await dialog.getByLabel('Priority').selectOption(priority);
  if (plan && (await dialog.getByLabel('Learning plan').inputValue()) === '') {
    await dialog.getByLabel('Learning plan').selectOption({ label: plan });
  }
  if (skill) await dialog.getByLabel('Skill').selectOption({ label: skill });
  if (topic) await dialog.getByLabel('Topic').selectOption({ label: topic });
  await dialog.getByRole('button', { name: 'Create Task' }).click();
  await dialog.waitFor({ state: 'hidden' });
}

const browser = await chromium.launch();
try {
  for (const theme of ['light', 'dark']) {
    for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
      const context = await browser.newContext({ viewport, colorScheme: theme });
      await seedThemePreference(context, theme);
      const page = await context.newPage();
      const planId = await addRoadmapThroughUi(page);

      // Add real resources through the UI on Learning Details.
      await page.goto(`${baseUrl}/learning/${planId}`, { waitUntil: 'networkidle' });
      await addResource(page, {
        title: 'MDN Web Docs',
        type: 'documentation',
        url: 'https://developer.mozilla.org/',
        description: 'Reference for HTML, CSS and JavaScript.',
      });
      await addResource(page, {
        title: 'React Learn Tutorial',
        type: 'tutorial',
        url: 'https://react.dev/learn',
        description: 'Official React tutorials.',
        skill: 'React Basics',
      });
      await addResource(page, {
        title: 'Semantic HTML notes',
        type: 'note',
        description: 'Personal summary of semantic elements.',
        skill: 'HTML & CSS Fundamentals',
        topic: 'Semantic HTML',
      });
      const noteCard = page.locator('article').filter({ hasText: 'Semantic HTML notes' });
      await noteCard.getByRole('button', { name: /Mark resource completed/ }).click();

      // Add real tasks on /tasks.
      await page.goto(`${baseUrl}/tasks`, { waitUntil: 'networkidle' });
      await addTask(page, {
        title: 'Review Flexbox and Grid',
        description: 'Read MDN guide and make a layout demo.',
        dueDate: dateOffset(-1),
        priority: 'high',
        opener: 'New Task',
        plan: 'Frontend Development',
        skill: 'HTML & CSS Fundamentals',
        topic: 'Flexbox and Grid',
      });
      await addTask(page, {
        title: 'Build a React component',
        description: 'Create a small component with props and state.',
        dueDate: dateOffset(3),
        priority: 'medium',
        opener: 'New Task',
        plan: 'Frontend Development',
        skill: 'React Basics',
      });
      await addTask(page, {
        title: 'Set up Vite project',
        description: 'Install dependencies and start the dev server.',
        dueDate: dateOffset(0),
        priority: 'low',
        opener: 'New Task',
        plan: 'Frontend Development',
      });
      const completedCard = page
        .locator('article')
        .filter({ has: page.getByRole('button', { name: 'Set up Vite project', exact: true }) });
      await completedCard.getByRole('checkbox').check();

      const dir = path.join(outputRoot, theme, viewportName);
      fs.mkdirSync(dir, { recursive: true });

      for (const item of PAGES) {
        let routePath = item.path;
        if (item.name === 'learning-details') {
          routePath = `/learning/${planId}`;
        } else if (item.name === 'roadmap-preview') {
          routePath = '/roadmaps/frontend-development';
        }
        await page.goto(baseUrl + routePath, { waitUntil: 'networkidle' });
        if (item.name === 'learning-details') {
          const toggle = page.getByRole('button', { name: 'Show topics for HTML & CSS Fundamentals' });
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
