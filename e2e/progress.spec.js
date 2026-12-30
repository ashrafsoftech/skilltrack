/* Playwright tests for Phase 4 Progress page metrics, chart and empty states. */

import { expect, test } from '@playwright/test';
import { addDays, getTodayString, getWeekRange } from '../src/lib/dates.js';
import { createDefaultData } from '../src/storage/defaults.js';
import { createTaskViaUi } from './phase2-helpers.mjs';
import { createProjectViaUi } from './phase3-helpers.mjs';
import {
  completeTaskViaUi,
  createPlanWithSkills,
  seedAppData,
  weeklyActivityRow,
} from './phase4-helpers.mjs';
import { VIEWPORTS } from './routes.mjs';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function todayDayLabel() {
  return DAY_LABELS[new Date().getDay()];
}

function localTimestamp(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0).toISOString();
}

test.describe('Progress', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('shows honest empty states and no chart on fresh data', async ({ page }) => {
    await page.goto('/progress');
    await expect(page.getByRole('heading', { level: 1, name: 'Progress' })).toBeVisible();
    const summary = page.locator('section[aria-label="Progress summary"]');
    await expect(summary.getByRole('group', { name: 'Completed plans' })).toContainText('0');
    await expect(summary.getByRole('group', { name: 'Active plans' })).toContainText('0');
    await expect(summary.getByRole('group', { name: 'Completed skills' })).toContainText('0');
    await expect(summary.getByRole('group', { name: 'Completed tasks' })).toContainText('0');

    await expect(page.getByText('0 of 5 completed learning tasks this week')).toBeVisible();
    await expect(page.getByText('No completed learning tasks recorded for this week yet.')).toBeVisible();
    await expect(page.getByText('No learning plans yet.')).toBeVisible();
    await expect(page.getByText('No projects yet.')).toBeVisible();
    await expect(page.locator('.recharts-wrapper')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: /achievement/i })).toHaveCount(0);
  });

  test('shows real metrics, weekly chart with accessible table, and plan/project progress', async ({
    page,
  }) => {
    await createPlanWithSkills(page, {
      planTitle: 'Active Plan',
      skills: ['HTML Basics', 'CSS Layout'],
      completedSkills: ['HTML Basics'],
    });
    await createPlanWithSkills(page, {
      planTitle: 'Completed Plan',
      completePlan: true,
    });
    await createProjectViaUi(page, {
      title: 'Portfolio Site',
      startDate: '2026-12-29',
      status: 'in-progress',
    });

    await page.goto('/tasks');
    await createTaskViaUi(page, {
      title: 'Study React',
      priority: 'high',
      planTitle: 'Active Plan',
    });
    await createTaskViaUi(page, {
      title: 'Build card',
      priority: 'medium',
      planTitle: 'Active Plan',
      projectTitle: 'Portfolio Site',
    });
    await createTaskViaUi(page, {
      title: 'Deploy site',
      priority: 'low',
      projectTitle: 'Portfolio Site',
    });
    await completeTaskViaUi(page, 'Study React');
    await completeTaskViaUi(page, 'Build card');
    await completeTaskViaUi(page, 'Deploy site');

    await page.goto('/progress');
    await expect(page.getByRole('heading', { level: 1, name: 'Progress' })).toBeVisible();
    const summary = page.locator('section[aria-label="Progress summary"]');
    await expect(summary.getByRole('group', { name: 'Completed plans' })).toContainText('1');
    await expect(summary.getByRole('group', { name: 'Active plans' })).toContainText('1');
    await expect(summary.getByRole('group', { name: 'Completed skills' })).toContainText('1');
    const completedTasksCard = summary.getByRole('group', { name: 'Completed tasks' });
    await expect(completedTasksCard).toContainText('3');
    await expect(completedTasksCard.getByText('All time (incl. projects)')).toBeVisible();

    // Weekly goal and progress indicator: 2 learning tasks; project-only Deploy excluded.
    await expect(page.getByText('2 of 5 completed learning tasks this week')).toBeVisible();
    await expect(
      page.getByText('Monday–Sunday completed learning tasks: 2 total this week.')
    ).toBeVisible();

    const chartSection = page.locator('section[aria-labelledby="weekly-activity-heading"]');
    await expect(chartSection.getByRole('heading', { name: 'Weekly learning activity' })).toBeVisible();
    await expect(chartSection.locator('.recharts-wrapper')).toBeVisible();
    await expect(chartSection.getByRole('figure')).toBeVisible();
    await expect(chartSection.locator('figure table tbody tr')).toHaveCount(7);
    await expect(weeklyActivityRow(page, todayDayLabel()).locator('td')).toHaveText('2');

    // Plan progress uses all plans and calculated getPlanProgress, not Recharts.
    const planProgress = page.locator('section[aria-labelledby="progress-plan-heading"]');
    await expect(planProgress.locator('li')).toHaveCount(2);
    await expect(planProgress.getByRole('link', { name: 'Active Plan' })).toBeVisible();
    await expect(planProgress.getByRole('link', { name: 'Completed Plan' })).toBeVisible();
    await expect(planProgress.getByRole('progressbar', { name: 'Active Plan progress' })).toHaveAttribute(
      'aria-valuenow',
      '50'
    );
    await expect(planProgress.getByText('No skills yet')).toBeVisible();

    const projectProgress = page.locator('section[aria-labelledby="progress-project-heading"]');
    await expect(projectProgress.locator('li')).toHaveCount(1);
    await expect(projectProgress.getByRole('link', { name: 'Portfolio Site' })).toBeVisible();
    await expect(
      projectProgress.getByRole('progressbar', { name: 'Portfolio Site progress' })
    ).toHaveAttribute('aria-valuenow', '100');

    // Recharts is only rendered on Progress, not Dashboard.
    await page.goto('/');
    await expect(page.locator('.recharts-wrapper')).toHaveCount(0);
    await expect(page.locator('.recharts-surface')).toHaveCount(0);
  });

  test('excludes a future-dated completed learning task within the current week from weekly goal and chart', async ({
    page,
  }) => {
    const todayString = getTodayString();
    const tomorrowString = addDays(todayString, 1);
    const week = getWeekRange(todayString);
    const now = new Date().toISOString();

    const data = createDefaultData();
    data.plans.push({
      id: 'plan-1',
      title: 'Plan',
      description: '',
      category: 'Frontend',
      startDate: '2026-12-28',
      targetDate: null,
      status: 'active',
      sourceRoadmapId: null,
      createdAt: now,
      updatedAt: now,
    });
    data.projects.push({
      id: 'project-1',
      title: 'Project',
      description: '',
      startDate: '2026-12-28',
      targetDate: null,
      status: 'in-progress',
      technologies: [],
      repoUrl: null,
      liveUrl: null,
      createdAt: now,
      updatedAt: now,
    });
    const makeTask = (id, title, completedAt, planId = null, projectId = null) => ({
      id,
      title,
      description: '',
      dueDate: null,
      priority: 'medium',
      status: 'completed',
      completedAt,
      planId,
      skillId: null,
      topicId: null,
      projectId,
      createdAt: now,
    });
    data.tasks.push(
      makeTask('today-task', 'Today learning task', localTimestamp(todayString), 'plan-1'),
      makeTask('future-task', 'Future learning task', localTimestamp(tomorrowString), 'plan-1'),
      makeTask('project-task', 'Project-only task', localTimestamp(todayString), null, 'project-1')
    );

    await seedAppData(page, data);
    await page.goto('/progress');

    // Lifetime completed tasks include all 3 completed tasks, including the
    // future-dated completed task and project-only task.
    const summary = page.locator('section[aria-label="Progress summary"]');
    await expect(summary.getByRole('group', { name: 'Completed tasks' })).toContainText('3');

    // Weekly goal and chart only count the today learning task (1); the
    // future-dated learning task and project-only task are excluded.
    await expect(page.getByText('1 of 5 completed learning tasks this week')).toBeVisible();
    await expect(
      page.getByText('Monday–Sunday completed learning tasks: 1 total this week.')
    ).toBeVisible();
    await expect(weeklyActivityRow(page, todayDayLabel()).locator('td')).toHaveText('1');
    if (tomorrowString <= week.end) {
      const futureDayLabel = DAY_LABELS[new Date(localTimestamp(tomorrowString)).getDay()];
      await expect(weeklyActivityRow(page, futureDayLabel).locator('td')).toHaveText('0');
    }
  });
});
