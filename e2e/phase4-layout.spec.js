/* Playwright layout/console checks for Phase 4 pages at 1440/390 Light/Dark. */

import { expect, test } from '@playwright/test';
import { getTodayString } from '../src/lib/dates.js';
import { createDefaultData } from '../src/storage/defaults.js';
import { seedAppData } from './phase4-helpers.mjs';
import { VIEWPORTS } from './routes.mjs';

function localNoonTimestamp(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0).toISOString();
}

function makePhase4LayoutData() {
  const data = createDefaultData();
  const now = new Date().toISOString();
  const today = getTodayString();
  const completedAt = localNoonTimestamp(today);

  data.plans.push({
    id: 'layout-plan',
    title: 'Layout Plan',
    description: 'A real plan',
    category: 'Frontend',
    startDate: today,
    targetDate: null,
    status: 'active',
    sourceRoadmapId: null,
    createdAt: now,
    updatedAt: now,
  });
  data.skills.push({
    id: 'layout-skill',
    planId: 'layout-plan',
    title: 'Layout Skill',
    description: '',
    order: 0,
    completed: true,
    completedAt,
    targetDate: null,
  });
  data.projects.push({
    id: 'layout-project',
    title: 'Layout Project',
    description: 'A real project',
    startDate: today,
    targetDate: null,
    status: 'in-progress',
    technologies: ['React'],
    repoUrl: null,
    liveUrl: null,
    createdAt: now,
    updatedAt: now,
  });
  data.tasks.push(
    {
      id: 'layout-task-1',
      title: 'Layout learning task',
      description: '',
      dueDate: null,
      priority: 'high',
      status: 'completed',
      completedAt,
      planId: 'layout-plan',
      skillId: null,
      topicId: null,
      projectId: 'layout-project',
      createdAt: now,
    },
    {
      id: 'layout-task-2',
      title: 'Layout project task',
      description: '',
      dueDate: null,
      priority: 'low',
      status: 'completed',
      completedAt,
      planId: null,
      skillId: null,
      topicId: null,
      projectId: 'layout-project',
      createdAt: now,
    }
  );
  data.activity.push({
    id: 'layout-activity',
    type: 'task-completed',
    entityType: 'task',
    entityId: 'layout-task-1',
    label: 'Completed task: Layout learning task',
    timestamp: completedAt,
  });

  return data;
}

for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
  for (const colorScheme of ['light', 'dark']) {
    test(`Phase 4 pages have no overflow or console errors at ${viewportName} in ${colorScheme}`, async ({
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

      await seedAppData(page, makePhase4LayoutData());

      for (const path of ['/', '/progress', '/settings']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(hasOverflow, `overflow on ${path} at ${viewportName} ${colorScheme}`).toBe(false);

        if (path === '/progress') {
          await expect(page.locator('.recharts-wrapper')).toBeVisible();
        } else {
          await expect(page.locator('.recharts-wrapper')).toHaveCount(0);
        }
      }

      expect(errors).toEqual([]);
    });
  }
}
