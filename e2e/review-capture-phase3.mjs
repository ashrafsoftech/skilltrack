/* Phase 3 review capture script (two submissions per round).
   Submission A: /projects at 1440px and 390px.
   Submission B: /projects/:projectId at 1440px and 390px.
   Real project/task data is created through the UI; the default System theme
   resolves to Light in headless Chromium. Before each submission, screenshots/
   is cleared so it contains only desktop.png and mobile.png.

   Usage (dev server on http://localhost:5173):
     npm run capture:review:phase3 -- A
     npm run capture:review:phase3 -- B */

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

async function addRoadmap(page) {
  await page.goto(`${baseUrl}/roadmaps`, { waitUntil: 'networkidle' });
  const card = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Frontend Development' }) });
  await card.getByRole('button', { name: 'Add to My Learning' }).click();
  await page.getByText('Added “Frontend Development” to My Learning.').waitFor();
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
    return saved.projects.find((project) => project.title === title);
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
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await addRoadmap(page);
  const mainProject = await addProject(page, {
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

  const projectUrl = `${baseUrl}/projects/${mainProject.id}`;

  fs.mkdirSync(outputDir, { recursive: true });
  for (const file of fs.readdirSync(outputDir)) {
    if (file.endsWith('.png')) {
      fs.rmSync(path.join(outputDir, file));
    }
  }

  const targetUrl = submission === 'A' ? `${baseUrl}/projects` : projectUrl;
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
      projectId: mainProject.id,
      projectTitle: mainProject.title,
      taskCount: 4,
      completedTasks: ['Set up Vite and Tailwind', 'Write project README'],
      pendingTasks: ['Build responsive header', 'Implement project cards'],
      resolvedTheme: await page.evaluate(() => document.documentElement.getAttribute('data-theme')),
    })
  );

  await context.close();
} finally {
  await browser.close();
}
