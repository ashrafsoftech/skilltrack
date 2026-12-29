/* Playwright tests for Phase 3 My Projects and Project page flows. */

import { expect, test } from '@playwright/test';
import { createPlanViaUi } from './helpers.mjs';
import { createTaskViaUi, taskCard } from './phase2-helpers.mjs';
import {
  createProjectViaUi,
  dateOffset,
  openNewProjectDialog,
  openProjectFromMyProjects,
  projectCard,
  readSavedData,
} from './phase3-helpers.mjs';
import { VIEWPORTS } from './routes.mjs';

test.describe('My Projects', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('shows the empty state, validates the form, creates, persists, edits and deletes a project', async ({
    page,
  }) => {
    await page.goto('/projects');
    await expect(page.getByRole('heading', { level: 1, name: 'My Projects' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No projects yet' })).toBeVisible();

    const dialog = await openNewProjectDialog(page);
    await expect(dialog.getByLabel(/screenshot|milestone/i)).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Create Project' }).click();
    await expect(dialog.getByText('Title is required.')).toBeVisible();

    await dialog.getByLabel('Title').fill('Portfolio');
    await dialog.getByLabel('Description').fill('A personal build project');
    await dialog.getByLabel('Start date').fill('2027-01-10');
    await dialog.getByLabel('Target date').fill('2027-01-05');
    await dialog.getByRole('button', { name: 'Create Project' }).click();
    await expect(dialog.getByText('Target date must be on or after the start date.')).toBeVisible();

    await dialog.getByLabel('Start date').fill('2026-12-29');
    await dialog.getByLabel('Target date').fill('2027-01-15');
    await dialog.getByLabel('Technologies').fill(' React , react, VITE ,  , CSS ');
    await dialog.getByLabel('Repository URL').fill('not a valid url');
    await dialog.getByLabel('Live URL').fill('   ');
    await dialog.getByRole('button', { name: 'Create Project' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('Created project “Portfolio”.')).toBeVisible();

    const card = projectCard(page, 'Portfolio');
    await expect(card).toBeVisible();
    await expect(card.getByText('A personal build project')).toBeVisible();
    await expect(card.getByText('Planned', { exact: true })).toBeVisible();
    await expect(card.getByText('No tasks yet')).toBeVisible();
    await expect(card.getByText('Started Dec 29, 2026')).toBeVisible();
    await expect(card.getByText('• Target Jan 15, 2027')).toBeVisible();
    await expect(card.getByRole('listitem')).toHaveText(['React', 'VITE', 'CSS']);
    await expect(
      card.getByRole('link', { name: 'Repository for Portfolio (opens in new tab)' })
    ).toHaveAttribute('href', 'not a valid url');
    await expect(card.getByRole('link', { name: /Live site/ })).toHaveCount(0);

    let saved = await readSavedData(page);
    expect(saved.projects).toHaveLength(1);
    expect(saved.projects[0]).toEqual(
      expect.objectContaining({
        title: 'Portfolio',
        description: 'A personal build project',
        startDate: '2026-12-29',
        targetDate: '2027-01-15',
        status: 'planned',
        technologies: ['React', 'VITE', 'CSS'],
        repoUrl: 'not a valid url',
        liveUrl: null,
      })
    );
    expect(saved.activity[saved.activity.length - 1]).toEqual(
      expect.objectContaining({
        type: 'project-created',
        label: 'Created project: Portfolio',
      })
    );

    // Edit the project and verify persistence after reload.
    await card.getByRole('button', { name: 'Edit Portfolio' }).click();
    const editDialog = page.getByRole('dialog', { name: 'Edit Project' });
    await expect(editDialog).toBeVisible();
    await editDialog.getByLabel('Title').fill('Portfolio Updated');
    await editDialog.getByLabel('Status').selectOption('in-progress');
    await editDialog.getByLabel('Target date').fill('');
    await editDialog.getByLabel('Repository URL').fill('   ');
    await editDialog.getByLabel('Live URL').fill('https://example.com/demo');
    await editDialog.getByRole('button', { name: 'Save Changes' }).click();
    await expect(editDialog).toBeHidden();
    await expect(page.getByText('Updated project “Portfolio Updated”.')).toBeVisible();

    const updatedCard = projectCard(page, 'Portfolio Updated');
    await expect(updatedCard.getByText('In Progress', { exact: true })).toBeVisible();
    await expect(updatedCard.getByText(/Target/)).toHaveCount(0);
    await expect(
      updatedCard.getByRole('link', { name: 'Live site for Portfolio Updated (opens in new tab)' })
    ).toHaveAttribute('target', '_blank');

    await page.reload();
    await expect(projectCard(page, 'Portfolio Updated')).toBeVisible();
    saved = await readSavedData(page);
    expect(saved.projects[0]).toEqual(
      expect.objectContaining({
        title: 'Portfolio Updated',
        status: 'in-progress',
        targetDate: null,
        repoUrl: null,
        liveUrl: 'https://example.com/demo',
      })
    );

    // Delete with confirmation wording and verify the empty state returns.
    await projectCard(page, 'Portfolio Updated')
      .getByRole('button', { name: 'Delete Portfolio Updated' })
      .click();
    const confirm = page.getByRole('dialog', { name: 'Delete project?' });
    await expect(confirm).toBeVisible();
    await expect(confirm.getByText(/Are you sure you want to delete “Portfolio Updated”\?/)).toBeVisible();
    await expect(confirm.getByText(/preserving your activity history/)).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete Project' }).click();
    await expect(confirm).toBeHidden();
    await expect(page.getByText('Deleted project “Portfolio Updated”.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No projects yet' })).toBeVisible();
    saved = await readSavedData(page);
    expect(saved.projects).toHaveLength(0);
    expect(saved.activity.some((entry) => entry.type === 'project-created')).toBe(true);
  });

  test('defaults status to planned and start date to today', async ({ page }) => {
    await page.goto('/projects');
    const dialog = await openNewProjectDialog(page);
    await expect(dialog.getByLabel('Start date')).toHaveValue(dateOffset(0));
    await expect(dialog.getByLabel('Status')).toHaveValue('planned');
    await dialog.getByLabel('Title').fill('Default project');
    await dialog.getByRole('button', { name: 'Create Project' }).click();
    await expect(dialog).toBeHidden();

    const saved = await readSavedData(page);
    expect(saved.projects[0].startDate).toBe(dateOffset(0));
    expect(saved.projects[0].status).toBe('planned');
    await expect(projectCard(page, 'Default project').getByText('Planned', { exact: true })).toBeVisible();
  });
});

test.describe('Project page', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('shows details, progress, assigned tasks read-only, edits and deletes while keeping tasks', async ({
    page,
  }) => {
    await createPlanViaUi(page, {
      title: 'Project plan',
      category: 'Frontend',
      startDate: '2026-12-27',
    });
    await createProjectViaUi(page, {
      title: 'Portfolio App',
      description: 'Build a personal portfolio.',
      startDate: '2026-12-29',
      targetDate: '2027-01-15',
      status: 'in-progress',
      technologies: 'React, Vite, Tailwind CSS',
      repoUrl: 'https://github.com/example/portfolio',
      liveUrl: 'https://portfolio.example.com',
    });

    await page.goto('/tasks');
    await createTaskViaUi(page, {
      title: 'Build hero section',
      dueDate: dateOffset(1),
      priority: 'high',
      planTitle: 'Project plan',
      projectTitle: 'Portfolio App',
    });
    await createTaskViaUi(page, {
      title: 'Write component tests',
      dueDate: dateOffset(-1),
      priority: 'medium',
      projectTitle: 'Portfolio App',
    });
    await createTaskViaUi(page, {
      title: 'Deploy site',
      dueDate: dateOffset(3),
      priority: 'low',
      projectTitle: 'Portfolio App',
    });
    await page.getByRole('checkbox', { name: 'Mark Deploy site complete' }).check();

    const projectId = await openProjectFromMyProjects(page, 'Portfolio App');
    await expect(page.getByText('In Progress', { exact: true })).toBeVisible();
    await expect(page.getByText('Build a personal portfolio.')).toBeVisible();
    await expect(page.getByText('Started: Dec 29, 2026')).toBeVisible();
    await expect(page.getByText('Target: Jan 15, 2027')).toBeVisible();

    const progress = page.getByRole('progressbar', { name: 'Portfolio App progress' });
    await expect(progress).toHaveAttribute('aria-valuenow', '33');
    await expect(page.getByText('33% (1/3 tasks)')).toBeVisible();

    const techList = page.getByRole('list', { name: 'Technologies for Portfolio App' });
    await expect(techList.getByRole('listitem')).toHaveText(['React', 'Vite', 'Tailwind CSS']);
    await expect(
      page.getByRole('link', { name: 'Repository for Portfolio App (opens in new tab)' })
    ).toHaveAttribute('href', 'https://github.com/example/portfolio');
    await expect(
      page.getByRole('link', { name: 'Live site for Portfolio App (opens in new tab)' })
    ).toHaveAttribute('target', '_blank');

    const assigned = page.locator('section[aria-labelledby="assigned-tasks-heading"]');
    await expect(assigned.getByRole('heading', { name: 'Assigned Tasks' })).toBeVisible();
    await expect(assigned.getByRole('listitem')).toHaveCount(3);
    await expect(assigned.getByText('Build hero section')).toBeVisible();
    await expect(assigned.getByText('Write component tests')).toBeVisible();
    await expect(assigned.getByText('Deploy site')).toBeVisible();
    await expect(assigned.getByText('Overdue ·')).toBeVisible();
    await expect(assigned.getByText(/Upcoming ·/)).toBeVisible();
    await expect(assigned.getByText('Completed', { exact: true })).toBeVisible();
    await expect(assigned.getByText('Plan: Project plan')).toBeVisible();
    await expect(assigned.getByRole('checkbox')).toHaveCount(0);
    await expect(assigned.getByRole('button')).toHaveCount(0);
    await expect(assigned.getByText(/Add Task/)).toHaveCount(0);
    await expect(assigned.getByRole('listitem').getByRole('link')).toHaveCount(6);
    await expect(
      assigned.getByRole('link', { name: 'View Build hero section in My Tasks' })
    ).toHaveAttribute('href', '/tasks');

    await assigned.getByRole('link', { name: 'View Build hero section in My Tasks' }).click();
    await expect(page).toHaveURL(/\/tasks$/);
    await expect(page.getByRole('heading', { level: 1, name: 'My Tasks' })).toBeVisible();
    await page.goto(`/projects/${projectId}`);

    // Edit from the project page.
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    const editDialog = page.getByRole('dialog', { name: 'Edit Project' });
    await editDialog.getByLabel('Title').fill('Portfolio App v2');
    await editDialog.getByLabel('Status').selectOption('on-hold');
    await editDialog.getByRole('button', { name: 'Save Changes' }).click();
    await expect(editDialog).toBeHidden();
    await expect(page.getByText('Updated project “Portfolio App v2”.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Portfolio App v2' })).toBeVisible();
    await expect(page.getByText('On Hold', { exact: true })).toBeVisible();

    // Delete with cascade wording; tasks keep learning links and only projectId clears.
    const savedBeforeDelete = await readSavedData(page);
    const activityBefore = savedBeforeDelete.activity;
    const planId = savedBeforeDelete.plans[0].id;

    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    const confirm = page.getByRole('dialog', { name: 'Delete project?' });
    await expect(confirm.getByText(/3 assigned tasks will keep all their details and learning links/)).toBeVisible();
    await expect(confirm.getByText(/only their project link cleared/)).toBeVisible();
    await expect(confirm.getByText(/Activity history is preserved/)).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete Project' }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByText('Deleted project “Portfolio App v2”.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No projects yet' })).toBeVisible();

    const saved = await readSavedData(page);
    expect(saved.projects).toHaveLength(0);
    expect(saved.tasks).toHaveLength(3);
    expect(saved.tasks.every((task) => task.projectId === null)).toBe(true);
    expect(saved.tasks.find((task) => task.title === 'Build hero section').planId).toBe(planId);
    expect(saved.activity).toEqual(activityBefore);

    await page.goto('/tasks');
    const heroCard = taskCard(page, 'Build hero section');
    await expect(heroCard).toContainText('Plan: Project plan');
    await expect(heroCard.getByText(/^Project:/)).toHaveCount(0);
  });

  test('shows a clear not-found state for an invalid project id', async ({ page }) => {
    await page.goto('/projects/does-not-exist');
    await expect(page.getByRole('heading', { level: 1, name: 'Project' })).toBeVisible();
    await expect(page.getByText(/Project not found\. It may have been deleted/)).toBeVisible();
    await page.getByRole('link', { name: 'Back to My Projects' }).first().click();
    await expect(page).toHaveURL(/\/projects$/);
  });
});

test('My Projects and Project page have no project filter on /tasks or unexpected controls', async ({
  page,
}) => {
  await createProjectViaUi(page, { title: 'No filter project', startDate: '2026-12-29' });
  await page.goto('/tasks');
  const filters = page.locator('section[aria-label="Task filters and sorting"]');
  await expect(filters.getByLabel('Priority')).toBeVisible();
  await expect(filters.getByLabel('Plan')).toBeVisible();
  await expect(filters.getByLabel('Sort by')).toBeVisible();
  await expect(filters.getByLabel('Project')).toHaveCount(0);
  await expect(filters.getByText('Project', { exact: true })).toHaveCount(0);
});

for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
  for (const colorScheme of ['light', 'dark']) {
    test(`Phase 3 pages have no overflow or console errors at ${viewportName} in ${colorScheme}`, async ({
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

      await createProjectViaUi(page, {
        title: 'Layout project',
        description: 'A deliberately long project description to check text wrapping on narrow screens.',
        startDate: '2026-12-29',
        targetDate: '2027-01-15',
        status: 'in-progress',
        technologies: 'React, Vite, Tailwind CSS',
        repoUrl: 'https://github.com/example/layout-project',
        liveUrl: 'https://example.com/layout-project',
      });
      await page.goto('/tasks');
      await createTaskViaUi(page, {
        title: 'Layout task',
        dueDate: dateOffset(2),
        priority: 'high',
        projectTitle: 'Layout project',
      });
      const projectId = (await readSavedData(page)).projects[0].id;

      for (const path of ['/projects', `/projects/${projectId}`, '/tasks']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(hasOverflow, `overflow on ${path} at ${viewportName} ${colorScheme}`).toBe(false);
      }
      expect(errors).toEqual([]);
    });
  }
}
