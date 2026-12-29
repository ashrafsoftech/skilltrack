/* Phase 3 capture script for SkillTrack.
   Captures every route with real Phase 3 content at 1440px and 390px in Light
   and Dark into captures/phase-3/<theme>/<viewport>/<page>.png.

   For each theme/viewport it seeds only the theme preference, then creates real
   data through the UI:
   - adds the Frontend Development roadmap,
   - creates two projects (one with technologies/links/status, one planned),
   - creates tasks assigned to the main project (pending/completed),

   Run with the dev server already running on http://localhost:5173:
     npm run capture:phase3
   Optional first argument: a different base URL. */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PAGES, VIEWPORTS } from './routes.mjs';
import { createDefaultData } from '../src/storage/defaults.js';

const baseUrl = process.argv[2] || 'http://localhost:5173';
const outputRoot = path.join(process.cwd(), 'captures', 'phase-3');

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

async function addProject(page, options) {
  await page.goto(`${baseUrl}/projects`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'New Project', exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Create Project' });
  await dialog.getByLabel('Title').fill(options.title);
  if (options.description) await dialog.getByLabel('Description').fill(options.description);
  if (options.startDate) await dialog.getByLabel('Start date').fill(options.startDate);
  if (options.targetDate) await dialog.getByLabel('Target date').fill(options.targetDate);
  if (options.status) await dialog.getByLabel('Status').selectOption(options.status);
  if (options.technologies) await dialog.getByLabel('Technologies').fill(options.technologies);
  if (options.repoUrl) await dialog.getByLabel('Repository URL').fill(options.repoUrl);
  if (options.liveUrl) await dialog.getByLabel('Live URL').fill(options.liveUrl);
  await dialog.getByRole('button', { name: 'Create Project' }).click();
  await dialog.waitFor({ state: 'hidden' });
  return page.evaluate((title) => {
    const saved = JSON.parse(window.localStorage.getItem('skilltrack:v1')).data;
    return saved.projects.find((project) => project.title === title).id;
  }, options.title);
}

async function addTask(page, { title, description, dueDate, priority, plan, skill, topic, project }) {
  await page.goto(`${baseUrl}/tasks`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'New Task', exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'New Task' });
  await dialog.getByLabel('Title').fill(title);
  if (description) await dialog.getByLabel('Description').fill(description);
  if (dueDate) await dialog.getByLabel('Due date').fill(dueDate);
  await dialog.getByLabel('Priority').selectOption(priority);
  if (plan) await dialog.getByLabel('Learning plan').selectOption({ label: plan });
  if (skill) await dialog.getByLabel('Skill').selectOption({ label: skill });
  if (topic) await dialog.getByLabel('Topic').selectOption({ label: topic });
  if (project) await dialog.getByLabel('Project').selectOption({ label: project });
  await dialog.getByRole('button', { name: 'Create Task' }).click();
  await dialog.waitFor({ state: 'hidden' });
}

async function completeTask(page, title) {
  await page.goto(`${baseUrl}/tasks`, { waitUntil: 'networkidle' });
  await page.getByRole('checkbox', { name: `Mark ${title} complete` }).check();
}

const browser = await chromium.launch();
try {
  for (const theme of ['light', 'dark']) {
    for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
      const context = await browser.newContext({ viewport, colorScheme: theme });
      await seedThemePreference(context, theme);
      const page = await context.newPage();
      const planId = await addRoadmapThroughUi(page);

      const projectId = await addProject(page, {
        title: 'Portfolio Website',
        description: 'A responsive personal portfolio with project case studies and dark mode.',
        startDate: dateOffset(-10),
        targetDate: dateOffset(20),
        status: 'in-progress',
        technologies: 'React, Vite, Tailwind CSS, JavaScript',
        repoUrl: 'https://github.com/example/portfolio',
        liveUrl: 'https://portfolio.example.com',
      });
      await addProject(page, {
        title: 'Learning Tracker API',
        description: 'A small REST API for tracking learning goals and study sessions.',
        startDate: dateOffset(2),
        status: 'planned',
        technologies: 'Node.js, Express, SQLite',
        repoUrl: 'https://github.com/example/learning-tracker-api',
      });

      await addTask(page, {
        title: 'Build responsive header',
        description: 'Mobile navigation drawer and desktop navigation links.',
        dueDate: dateOffset(-1),
        priority: 'high',
        plan: 'Frontend Development',
        skill: 'HTML & CSS Fundamentals',
        topic: 'Flexbox and Grid',
        project: 'Portfolio Website',
      });
      await addTask(page, {
        title: 'Set up Vite and Tailwind',
        description: 'Configure the build tool and design tokens.',
        dueDate: dateOffset(-2),
        priority: 'medium',
        plan: 'Frontend Development',
        project: 'Portfolio Website',
      });
      await addTask(page, {
        title: 'Implement project cards',
        description: 'Show project status, stack and links.',
        dueDate: dateOffset(3),
        priority: 'medium',
        plan: 'Frontend Development',
        skill: 'React Basics',
        project: 'Portfolio Website',
      });
      await addTask(page, {
        title: 'Write project README',
        description: 'Document setup, structure and decisions.',
        priority: 'low',
        project: 'Portfolio Website',
      });
      await completeTask(page, 'Set up Vite and Tailwind');
      await completeTask(page, 'Write project README');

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
