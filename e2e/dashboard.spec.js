/* Playwright tests for Phase 4 Dashboard page and interactions. */

import { expect, test } from '@playwright/test';
import { createDefaultData } from '../src/storage/defaults.js';
import { createTaskViaUi } from './phase2-helpers.mjs';
import { createProjectViaUi, dateOffset, readSavedData } from './phase3-helpers.mjs';
import { completeTaskViaUi, createPlanWithSkills, seedAppData } from './phase4-helpers.mjs';
import { VIEWPORTS } from './routes.mjs';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('shows honest empty states, welcome fallback, quick actions and no charts on fresh data', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
    await expect(page.getByText('Welcome to SkillTrack')).toBeVisible();

    for (const label of ['New Plan', 'New Task', 'New Project']) {
      await expect(page.getByRole('button', { name: label, exact: true })).toBeVisible();
    }

    const stats = page.locator('section[aria-label="Key learning statistics"]');
    await expect(stats.getByRole('group', { name: 'Active learning plans' })).toContainText('0');
    await expect(stats.getByRole('group', { name: 'Pending tasks' })).toContainText('0');
    await expect(stats.getByRole('group', { name: 'Overdue tasks' })).toContainText('0');
    await expect(stats.getByRole('group', { name: 'Active projects' })).toContainText('0');

    await expect(page.getByText('No active learning plans yet.')).toBeVisible();
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'My Learning' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Explore Roadmaps' })).toBeVisible();
    await expect(page.getByText('No upcoming tasks in the next 7 days.')).toBeVisible();
    await expect(page.getByText('No active projects.')).toBeVisible();
    await expect(page.getByText('No recent activity yet.')).toBeVisible();
    await expect(page.getByText('0 of 5 completed learning tasks this week')).toBeVisible();
    await expect(page.locator('.recharts-wrapper')).toHaveCount(0);
    await expect(page.locator('.recharts-surface')).toHaveCount(0);
  });

  test('shows populated sections, weekly goal, recent activity and full task modal actions', async ({
    page,
  }) => {
    await createPlanWithSkills(page, {
      planTitle: 'Frontend Plan',
      skills: ['HTML Basics'],
      completedSkills: ['HTML Basics'],
    });
    await createProjectViaUi(page, {
      title: 'Portfolio Site',
      startDate: '2026-12-29',
      status: 'in-progress',
    });

    await page.goto('/tasks');
    await createTaskViaUi(page, {
      title: 'Study Flexbox',
      dueDate: dateOffset(1),
      priority: 'high',
      planTitle: 'Frontend Plan',
    });
    await createTaskViaUi(page, {
      title: 'Build hero',
      dueDate: dateOffset(2),
      priority: 'medium',
      planTitle: 'Frontend Plan',
      projectTitle: 'Portfolio Site',
    });
    await createTaskViaUi(page, {
      title: 'Deploy project',
      dueDate: dateOffset(3),
      priority: 'low',
      projectTitle: 'Portfolio Site',
    });
    await createTaskViaUi(page, {
      title: 'Upcoming review',
      dueDate: dateOffset(2),
      priority: 'medium',
    });
    await createTaskViaUi(page, {
      title: 'Overdue cleanup',
      dueDate: dateOffset(-1),
      priority: 'high',
    });
    await completeTaskViaUi(page, 'Study Flexbox');
    await completeTaskViaUi(page, 'Build hero');
    await completeTaskViaUi(page, 'Deploy project');

    await page.goto('/');
    await expect(page.getByText('Welcome to SkillTrack')).toBeVisible();
    const stats = page.locator('section[aria-label="Key learning statistics"]');
    await expect(stats.getByRole('group', { name: 'Active learning plans' })).toContainText('1');
    await expect(stats.getByRole('group', { name: 'Pending tasks' })).toContainText('2');
    await expect(stats.getByRole('group', { name: 'Overdue tasks' })).toContainText('1');
    await expect(
      stats.getByRole('group', { name: 'Overdue tasks' }).getByText('Needs attention')
    ).toBeVisible();
    await expect(stats.getByRole('group', { name: 'Active projects' })).toContainText('1');

    // Active learning plan card with calculated progress and detail link.
    const activePlans = page.locator('section[aria-labelledby="dashboard-active-plans-heading"]');
    await expect(activePlans.getByRole('link', { name: 'Frontend Plan' })).toBeVisible();
    await expect(activePlans.getByText('Frontend', { exact: true })).toBeVisible();
    await expect(activePlans.getByRole('progressbar', { name: 'Frontend Plan progress' })).toHaveAttribute(
      'aria-valuenow',
      '100'
    );

    // Upcoming tasks exclude overdue/completed tasks.
    const upcoming = page.locator('section[aria-labelledby="dashboard-upcoming-tasks-heading"]');
    await expect(upcoming.getByText('Upcoming review')).toBeVisible();
    await expect(upcoming.getByText('Overdue cleanup')).toHaveCount(0);
    await expect(upcoming.getByText('Study Flexbox')).toHaveCount(0);

    // Project overview card with calculated progress.
    const projectOverview = page.locator(
      'section[aria-labelledby="dashboard-project-overview-heading"]'
    );
    await expect(projectOverview.getByRole('link', { name: 'Portfolio Site' })).toBeVisible();
    await expect(projectOverview.getByText('In Progress', { exact: true })).toBeVisible();
    await expect(
      projectOverview.getByRole('progressbar', { name: 'Portfolio Site progress' })
    ).toHaveAttribute('aria-valuenow', '100');

    // Weekly goal: 2 learning-task completions (project-only Deploy and skill completion excluded).
    await expect(page.getByText('2 of 5 completed learning tasks this week')).toBeVisible();
    const goalSection = page.locator('section[aria-labelledby="dashboard-weekly-goal-heading"]');
    await expect(goalSection.getByRole('progressbar', { name: 'Weekly learning goal progress' })).toHaveAttribute(
      'aria-valuenow',
      '40'
    );
    await expect(goalSection.getByText('Goal met')).toHaveCount(0);

    // Recent activity: latest 5 entries from real actions.
    const recent = page.locator('section[aria-labelledby="dashboard-recent-activity-heading"]');
    await expect(recent.locator('li')).toHaveCount(5);
    await expect(recent.getByText('Completed task: Deploy project')).toBeVisible();

    // Full task details modal + complete/uncomplete + edit + delete.
    await upcoming.getByRole('button', { name: /Upcoming review/ }).click();
    const details = page.getByRole('dialog', { name: 'Task Details' });
    await expect(details).toBeVisible();
    await expect(details.getByRole('button', { name: 'Mark Complete' })).toBeVisible();
    await details.getByRole('button', { name: 'Mark Complete' }).click();
    await expect(details.getByRole('button', { name: 'Mark Pending' })).toBeVisible();
    await details.getByRole('button', { name: 'Mark Pending' }).click();
    await expect(details.getByRole('button', { name: 'Mark Complete' })).toBeVisible();

    await details.getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(details).toBeHidden();
    const editDialog = page.getByRole('dialog', { name: 'Edit Task' });
    await editDialog.getByLabel('Title').fill('Upcoming review edited');
    await editDialog.getByRole('button', { name: 'Save Task' }).click();
    await expect(editDialog).toBeHidden();
    await expect(upcoming.getByText('Upcoming review edited')).toBeVisible();

    await upcoming.getByRole('button', { name: /Upcoming review edited/ }).click();
    const details2 = page.getByRole('dialog', { name: 'Task Details' });
    await details2.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(details2).toBeHidden();
    const confirm = page.getByRole('dialog', { name: 'Delete task “Upcoming review edited”?' });
    await expect(confirm.getByText(/permanently remove the task/)).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete Task' }).click();
    await expect(confirm).toBeHidden();
    await expect(page.getByText('Deleted task “Upcoming review edited”.')).toBeVisible();
    await expect(upcoming.getByText('Upcoming review edited')).toHaveCount(0);
    await expect(page.locator('.recharts-wrapper')).toHaveCount(0);
  });

  test('quick actions create a plan, task and project through shared modals and persist', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'New Plan', exact: true }).click();
    const planDialog = page.getByRole('dialog', { name: 'New learning plan' });
    await planDialog.getByLabel('Title').fill('Quick Plan');
    await planDialog.getByLabel('Category').fill('Frontend');
    await planDialog.getByRole('button', { name: 'Create plan' }).click();
    await expect(planDialog).toBeHidden();
    await expect(page.getByText('Created plan “Quick Plan”.')).toBeVisible();

    await page.getByRole('button', { name: 'New Task', exact: true }).click();
    const taskDialog = page.getByRole('dialog', { name: 'New Task' });
    await taskDialog.getByLabel('Title').fill('Quick Task');
    await taskDialog.getByLabel('Due date').fill(dateOffset(1));
    await taskDialog.getByRole('button', { name: 'Create Task' }).click();
    await expect(taskDialog).toBeHidden();
    await expect(page.getByText('Created task “Quick Task”.')).toBeVisible();

    await page.getByRole('button', { name: 'New Project', exact: true }).click();
    const projectDialog = page.getByRole('dialog', { name: 'Create Project' });
    await projectDialog.getByLabel('Title').fill('Quick Project');
    await projectDialog.getByRole('button', { name: 'Create Project' }).click();
    await expect(projectDialog).toBeHidden();
    await expect(page.getByText('Created project “Quick Project”.')).toBeVisible();

    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Quick Plan', exact: true })).toBeVisible();
    const upcoming = page.locator('section[aria-labelledby="dashboard-upcoming-tasks-heading"]');
    await expect(upcoming.getByText('Quick Task', { exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Quick Project', exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('main').getByRole('link', { name: 'Quick Plan', exact: true })).toBeVisible();
    await expect(
      page
        .locator('section[aria-labelledby="dashboard-upcoming-tasks-heading"]')
        .getByText('Quick Task', { exact: true })
    ).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Quick Project', exact: true })).toBeVisible();

    const saved = await readSavedData(page);
    expect(saved.plans.some((plan) => plan.title === 'Quick Plan')).toBe(true);
    expect(saved.tasks.some((task) => task.title === 'Quick Task')).toBe(true);
    expect(saved.projects.some((project) => project.title === 'Quick Project')).toBe(true);
  });

  test('uses the saved profile name in the welcome message without adding profile editing', async ({
    page,
  }) => {
    const data = createDefaultData();
    data.settings.profile.name = 'Ashraf';
    await seedAppData(page, data);

    await expect(page.getByText('Welcome back, Ashraf')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
    await expect(page.locator('main input, main textarea, main select')).toHaveCount(0);
  });
});
