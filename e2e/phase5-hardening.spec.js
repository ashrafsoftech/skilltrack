/* Playwright hardening tests for Phase 5 (accessibility, keyboard, focus,
   responsive targets, empty/edge states). */

import { expect, test } from '@playwright/test';
import { getTodayString, getWeekRange } from '../src/lib/dates.js';
import { createDefaultData } from '../src/storage/defaults.js';
import { seedAppData } from './phase4-helpers.mjs';
import { VIEWPORTS } from './routes.mjs';

function localNoon(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0).toISOString();
}

function makeHardeningData() {
  const data = createDefaultData();
  const now = new Date().toISOString();
  const today = getTodayString();
  data.plans.push({
    id: 'h-plan',
    title: 'Hardening Plan',
    description: 'A plan for hardening checks',
    category: 'Frontend',
    startDate: today,
    targetDate: null,
    status: 'active',
    sourceRoadmapId: null,
    createdAt: now,
    updatedAt: now,
  });
  data.skills.push({
    id: 'h-skill',
    planId: 'h-plan',
    title: 'Hardening Skill',
    description: '',
    order: 0,
    completed: false,
    completedAt: null,
    targetDate: null,
  });
  data.topics.push({
    id: 'h-topic',
    skillId: 'h-skill',
    title: 'Hardening Topic',
    order: 0,
    completed: false,
    completedAt: null,
  });
  data.projects.push({
    id: 'h-project',
    title: 'Hardening Project',
    description: 'Project',
    startDate: today,
    targetDate: null,
    status: 'in-progress',
    technologies: ['React'],
    repoUrl: 'https://github.com/example/hardening',
    liveUrl: 'https://example.com/hardening',
    createdAt: now,
    updatedAt: now,
  });
  data.tasks.push(
    {
      id: 'h-task',
      title: 'Hardening task',
      description: '',
      dueDate: today,
      priority: 'high',
      status: 'pending',
      completedAt: null,
      planId: 'h-plan',
      skillId: 'h-skill',
      topicId: 'h-topic',
      projectId: 'h-project',
      createdAt: now,
    },
    {
      id: 'h-completed',
      title: 'Completed hardening task',
      description: '',
      dueDate: null,
      priority: 'medium',
      status: 'completed',
      completedAt: localNoon(today),
      planId: 'h-plan',
      skillId: null,
      topicId: null,
      projectId: null,
      createdAt: now,
    }
  );
  data.resources.push({
    id: 'h-resource',
    title: 'Hardening resource',
    type: 'article',
    url: 'https://example.com/resource',
    description: '',
    planId: 'h-plan',
    skillId: 'h-skill',
    topicId: 'h-topic',
    status: 'saved',
    createdAt: now,
  });
  return data;
}

test.describe('Phase 5 hardening', () => {
  test('skip-to-main link is hidden, appears on focus and moves focus to main content', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    await page.goto('/');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toHaveAttribute('href', '#main-content');
    const hidden = await skip.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return style.position === 'absolute' && style.width === '1px' && style.height === '1px';
    });
    expect(hidden).toBe(true);

    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    const box = await skip.boundingBox();
    expect(box.width).toBeGreaterThan(40);
    expect(box.height).toBeGreaterThan(20);

    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
    await page.keyboard.press('Tab');
    const insideMain = await page.evaluate(() => {
      const main = document.getElementById('main-content');
      return Boolean(main && main.contains(document.activeElement));
    });
    expect(insideMain).toBe(true);
  });

  test('mobile interactive targets meet 40px on the key padded links and buttons', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.mobile);
    await seedAppData(page, makeHardeningData());

    const checks = [
      { path: '/learning/h-plan', name: 'Back to My Learning' },
      { path: '/roadmaps/frontend-development', name: 'Back to Explore Roadmaps' },
      { path: '/projects/h-project', name: 'Back to My Projects' },
      { path: '/progress', name: 'Hardening Plan' },
      { path: '/progress', name: 'Hardening Project' },
      { path: '/projects', name: 'Repository for Hardening Project (opens in new tab)' },
      { path: '/projects', name: 'Live site for Hardening Project (opens in new tab)' },
    ];

    for (const check of checks) {
      await page.goto(check.path);
      const link = page.getByRole('link', { name: check.name, exact: true }).first();
      await expect(link).toBeVisible();
      const box = await link.boundingBox();
      expect(box.height, `${check.name} height on ${check.path}`).toBeGreaterThanOrEqual(40);
    }

    await page.goto('/learning/h-plan');
    const openResource = page.getByRole('link', { name: /Open Resource/ }).first();
    await expect(openResource).toBeVisible();
    expect((await openResource.boundingBox()).height).toBeGreaterThanOrEqual(40);

    await page.goto('/tasks');
    const taskTitle = page.getByRole('button', { name: 'Hardening task', exact: true });
    await expect(taskTitle).toBeVisible();
    expect((await taskTitle.boundingBox()).height).toBeGreaterThanOrEqual(40);
  });

  test('duplicate controls have distinct accessible names and dark tokens are applied', async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    await page.goto('/roadmaps');
    await expect(page.getByRole('link', { name: 'Preview Frontend Development' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Add to My Learning: Frontend Development' })
    ).toBeVisible();

    await page.goto('/');
    await expect(page.getByRole('link', { name: 'View all active learning plans' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'View all upcoming tasks' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'View all projects' })).toBeVisible();

    // Exactly one theme toggle should be in the accessibility tree per viewport.
    await expect(page.getByRole('button', { name: /^Switch to (dark|light) theme$/ })).toHaveCount(1);

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/settings');
    const darkPrimary = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()
    );
    expect(darkPrimary).toBe('#818CF8');
    const darkDanger = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--danger').trim()
    );
    expect(darkDanger).toBe('#F87171');
  });

  test('toast live region is present and announces created feedback', async ({ page }) => {
    await page.goto('/settings');
    const status = page.getByRole('status').first();
    await expect(status).toBeAttached();
    await page.getByLabel('Weekly target (learning tasks)').fill('6');
    await page.getByRole('button', { name: 'Save goal' }).click();
    await expect(status).toContainText('Weekly goal saved.');
    const live = await status.getAttribute('aria-live');
    expect(live).toBe('polite');
  });

  test('invalid routes and empty/edge states show clear content without console errors at 1440/390', async ({
    page,
  }) => {
    const errors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    for (const viewport of Object.values(VIEWPORTS)) {
      await page.setViewportSize(viewport);
      for (const path of [
        '/learning/does-not-exist',
        '/roadmaps/does-not-exist',
        '/projects/does-not-exist',
        '/no-such-route',
        '/',
        '/learning',
        '/tasks',
        '/projects',
        '/progress',
        '/settings',
        '/achievements',
      ]) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(hasOverflow, `overflow on ${path}`).toBe(false);
      }
    }
    expect(errors).toEqual([]);
  });

  test('weekly goal boundary still holds for future-dated tasks after hardening', async ({ page }) => {
    const data = makeHardeningData();
    const today = getTodayString();
    const week = getWeekRange(today);
    // Only add a future task if tomorrow is still inside this week.
    const day = new Date();
    day.setDate(day.getDate() + 1);
    const y = day.getFullYear();
    const m = String(day.getMonth() + 1).padStart(2, '0');
    const d = String(day.getDate()).padStart(2, '0');
    const tomorrow = `${y}-${m}-${d}`;
    if (tomorrow <= week.end) {
      data.tasks.push({
        id: 'h-future',
        title: 'Future learning task',
        description: '',
        dueDate: null,
        priority: 'medium',
        status: 'completed',
        completedAt: localNoon(tomorrow),
        planId: 'h-plan',
        skillId: null,
        topicId: null,
        projectId: null,
        createdAt: new Date().toISOString(),
      });
    }
    await seedAppData(page, data);
    await page.goto('/progress');
    await expect(page.getByText('1 of 5 completed learning tasks this week')).toBeVisible();
  });
});
