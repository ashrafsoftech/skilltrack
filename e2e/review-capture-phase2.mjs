/* Phase 2 review capture script (owner-approved two-submission process).
   Submission A: /tasks at 1440px and 390px.
   Submission B: /learning/:planId resource management and recommended resources
   at 1440px and 390px.
   Real data is created through the UI; the default System theme resolves to
   Light in headless Chromium. Before each submission, screenshots/ is cleared
   so it contains only the two current images (desktop.png, mobile.png).

   Usage (dev server on http://localhost:5173):
     npm run capture:review:phase2 -- A
     npm run capture:review:phase2 -- B */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const submission = (process.argv[2] || 'A').toUpperCase();
const baseUrl = process.argv[3] || 'http://localhost:5173';
const outputDir = path.join(process.cwd(), 'screenshots');

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function addTask(page, { title, description, dueDate, priority, plan, skill, topic }) {
  await page.getByRole('button', { name: 'New Task', exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'New Task' });
  await dialog.getByLabel('Title').fill(title);
  if (description) await dialog.getByLabel('Description').fill(description);
  if (dueDate) await dialog.getByLabel('Due date').fill(dueDate);
  await dialog.getByLabel('Priority').selectOption(priority);
  if (plan) await dialog.getByLabel('Learning plan').selectOption({ label: plan });
  if (skill) await dialog.getByLabel('Skill').selectOption({ label: skill });
  if (topic) await dialog.getByLabel('Topic').selectOption({ label: topic });
  await dialog.getByRole('button', { name: 'Create Task' }).click();
  await dialog.waitFor({ state: 'hidden' });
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

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Add the Frontend Development roadmap through the UI.
  await page.goto(`${baseUrl}/roadmaps`, { waitUntil: 'networkidle' });
  const roadmapCard = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Frontend Development' }) });
  await roadmapCard.getByRole('button', { name: 'Add to My Learning' }).click();
  await page.getByText('Added “Frontend Development” to My Learning.').waitFor();
  const plan = await page.evaluate(() => {
    const saved = JSON.parse(window.localStorage.getItem('skilltrack:v1')).data;
    return saved.plans.find((item) => item.sourceRoadmapId === 'frontend-development');
  });
  const planUrl = `${baseUrl}/learning/${plan.id}`;

  // Create tasks through the UI (used by Submission A, harmless data for B).
  await page.goto(`${baseUrl}/tasks`, { waitUntil: 'networkidle' });
  await addTask(page, {
    title: 'Review Flexbox and Grid',
    description: 'Read MDN guide and make a layout demo.',
    dueDate: dateOffset(-1),
    priority: 'high',
    plan: 'Frontend Development',
    skill: 'HTML & CSS Fundamentals',
    topic: 'Flexbox and Grid',
  });
  await addTask(page, {
    title: 'Build a React component',
    description: 'Create a small component with props and state.',
    dueDate: dateOffset(3),
    priority: 'medium',
    plan: 'Frontend Development',
    skill: 'React Basics',
  });
  await addTask(page, {
    title: 'Set up Vite project',
    description: 'Install dependencies and start the dev server.',
    dueDate: dateOffset(0),
    priority: 'low',
    plan: 'Frontend Development',
  });
  const completedCard = page
    .locator('article')
    .filter({ has: page.getByRole('button', { name: 'Set up Vite project', exact: true }) });
  await completedCard.getByRole('checkbox').check();

  // Create real resources through the UI.
  await page.goto(planUrl, { waitUntil: 'networkidle' });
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

  // Only the two current review images should remain in screenshots/.
  fs.mkdirSync(outputDir, { recursive: true });
  for (const file of fs.readdirSync(outputDir)) {
    if (file.endsWith('.png')) {
      fs.rmSync(path.join(outputDir, file));
    }
  }

  const desk = page;
  if (submission === 'A') {
    await desk.goto(`${baseUrl}/tasks`, { waitUntil: 'networkidle' });
  } else {
    await desk.goto(planUrl, { waitUntil: 'networkidle' });
  }
  await desk.getByRole('heading', { level: 1 }).waitFor();
  await desk.screenshot({ path: path.join(outputDir, 'desktop.png'), fullPage: true });
  console.log(`saved screenshots/desktop.png for submission ${submission}`);

  await desk.setViewportSize({ width: 390, height: 844 });
  if (submission === 'A') {
    await desk.goto(`${baseUrl}/tasks`, { waitUntil: 'networkidle' });
  } else {
    await desk.goto(planUrl, { waitUntil: 'networkidle' });
  }
  await desk.getByRole('heading', { level: 1 }).waitFor();
  await desk.screenshot({ path: path.join(outputDir, 'mobile.png'), fullPage: true });
  console.log(`saved screenshots/mobile.png for submission ${submission}`);

  console.log(
    JSON.stringify({
      submission,
      planId: plan.id,
      planTitle: plan.title,
      planCategory: plan.category,
      tasks: [
        { title: 'Review Flexbox and Grid', dueDate: dateOffset(-1), priority: 'high', status: 'pending' },
        { title: 'Build a React component', dueDate: dateOffset(3), priority: 'medium', status: 'pending' },
        { title: 'Set up Vite project', dueDate: dateOffset(0), priority: 'low', status: 'completed' },
      ],
      resources: [
        { title: 'MDN Web Docs', type: 'documentation', link: 'plan', status: 'saved' },
        { title: 'React Learn Tutorial', type: 'tutorial', link: 'skill: React Basics', status: 'saved' },
        { title: 'Semantic HTML notes', type: 'note', link: 'topic: Semantic HTML', status: 'completed' },
      ],
      resolvedTheme: await desk.evaluate(() => document.documentElement.getAttribute('data-theme')),
    })
  );

  await context.close();
} finally {
  await browser.close();
}
