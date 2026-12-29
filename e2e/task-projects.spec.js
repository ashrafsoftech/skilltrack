/* Playwright tests for Phase 3 task-project activation and saved project links. */

import { expect, test } from '@playwright/test';
import { createDefaultData } from '../src/storage/defaults.js';
import { createPlanViaUi, openPlanFromMyLearning } from './helpers.mjs';
import { createTaskViaUi, taskCard } from './phase2-helpers.mjs';
import {
  createProjectViaUi,
  openProjectFromMyProjects,
  readSavedData,
} from './phase3-helpers.mjs';
import { VIEWPORTS } from './routes.mjs';

test.describe('Task project assignment (Interpretation A)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('assigns, displays, reassigns and clears a project via the shared task dialog and updates progress', async ({
    page,
  }) => {
    await createProjectViaUi(page, { title: 'Alpha Project', startDate: '2026-12-29' });
    await createProjectViaUi(page, { title: 'Beta Project', startDate: '2026-12-29' });

    await page.goto('/tasks');
    await createTaskViaUi(page, {
      title: 'Build alpha feature',
      priority: 'high',
      projectTitle: 'Alpha Project',
    });
    const card = taskCard(page, 'Build alpha feature');
    await expect(card.getByText('Project: Alpha Project')).toBeVisible();

    await page.getByRole('button', { name: 'View details for task: Build alpha feature' }).click();
    const details = page.getByRole('dialog', { name: 'Task Details' });
    await expect(details.getByText('Project: Alpha Project')).toBeVisible();
    await expect(details.getByText('Alpha Project', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(details).toBeHidden();

    let projectId = await openProjectFromMyProjects(page, 'Alpha Project');
    await expect(page.getByText('0% (0/1 task)')).toBeVisible();
    const assigned = page.locator('section[aria-labelledby="assigned-tasks-heading"]');
    await expect(assigned.getByText('Build alpha feature')).toBeVisible();
    expect(projectId).toBeTruthy();

    await page.goto('/tasks');
    await page.getByRole('checkbox', { name: 'Mark Build alpha feature complete' }).check();
    await page.goto(`/projects/${projectId}`);
    await expect(page.getByRole('progressbar', { name: 'Alpha Project progress' })).toHaveAttribute(
      'aria-valuenow',
      '100'
    );
    await expect(page.getByText('100% (1/1 task)')).toBeVisible();

    // Edit the task to move it to Beta Project.
    await page.goto('/tasks');
    await taskCard(page, 'Build alpha feature').getByRole('button', {
      name: 'Edit task: Build alpha feature',
    }).click();
    const editDialog = page.getByRole('dialog', { name: 'Edit Task' });
    await expect(editDialog.getByLabel('Project')).toHaveValue(
      (await readSavedData(page)).projects.find((project) => project.title === 'Alpha Project').id
    );
    await editDialog.getByLabel('Project').selectOption({ label: 'Beta Project' });
    await editDialog.getByRole('button', { name: 'Save Task' }).click();
    await expect(editDialog).toBeHidden();
    await expect(taskCard(page, 'Build alpha feature').getByText('Project: Beta Project')).toBeVisible();

    await page.goto(`/projects/${projectId}`);
    await expect(page.getByText('No tasks assigned to this project yet.')).toBeVisible();
    await expect(page.getByText('No tasks yet')).toBeVisible();

    // Learning Details Add Task uses the same shared form with project assignment.
    await createPlanViaUi(page, {
      title: 'Learning with project',
      category: 'Frontend',
      startDate: '2026-12-27',
    });
    const planId = await openPlanFromMyLearning(page, 'Learning with project');
    await page.getByRole('button', { name: 'Add Task', exact: true }).click();
    const addDialog = page.getByRole('dialog', { name: 'New Task' });
    await expect(addDialog.getByLabel('Learning plan')).toHaveValue(planId);
    await addDialog.getByLabel('Title').fill('Learning task with project');
    await addDialog.getByLabel('Project').selectOption({ label: 'Beta Project' });
    await addDialog.getByRole('button', { name: 'Create Task' }).click();
    await expect(addDialog).toBeHidden();

    await page.goto('/tasks');
    const learningCard = taskCard(page, 'Learning task with project');
    await expect(learningCard.getByText('Project: Beta Project')).toBeVisible();
    await expect(learningCard.getByText('Plan: Learning with project')).toBeVisible();

    const betaId = (await readSavedData(page)).projects.find((project) => project.title === 'Beta Project').id;
    await page.goto(`/projects/${betaId}`);
    await expect(page.getByText('50% (1/2 tasks)')).toBeVisible();
    const betaAssigned = page.locator('section[aria-labelledby="assigned-tasks-heading"]');
    await expect(betaAssigned.getByRole('listitem')).toHaveCount(2);
    await expect(betaAssigned.getByText('Learning task with project')).toBeVisible();

    // Deleting a task updates project progress.
    await page.goto('/tasks');
    await taskCard(page, 'Build alpha feature').getByRole('button', {
      name: 'Delete task: Build alpha feature',
    }).click();
    const confirm = page.getByRole('dialog', { name: 'Delete task “Build alpha feature”?' });
    await confirm.getByRole('button', { name: 'Delete Task' }).click();
    await expect(confirm).toBeHidden();
    await page.goto(`/projects/${betaId}`);
    await expect(page.getByText('0% (0/1 task)')).toBeVisible();
  });

  test('preserves and displays an existing saved Task.projectId through load and unrelated edits', async ({
    page,
  }) => {
    await page.route('**/__seed', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body></body></html>' })
    );
    await page.goto('/__seed');
    const data = createDefaultData();
    data.projects.push({
      id: 'saved-project',
      title: 'Saved Project',
      description: 'Existing saved project',
      startDate: '2026-12-01',
      targetDate: null,
      status: 'in-progress',
      technologies: ['React'],
      repoUrl: null,
      liveUrl: null,
      createdAt: '2026-12-29T10:00:00.000Z',
      updatedAt: '2026-12-29T10:00:00.000Z',
    });
    data.tasks.push({
      id: 'saved-task',
      title: 'Saved task',
      description: '',
      dueDate: null,
      priority: 'medium',
      status: 'pending',
      completedAt: null,
      planId: null,
      skillId: null,
      topicId: null,
      projectId: 'saved-project',
      createdAt: '2026-12-29T10:00:00.000Z',
    });
    await page.evaluate((saved) => {
      window.localStorage.setItem(
        'skilltrack:v1',
        JSON.stringify({ schemaVersion: 1, data: saved })
      );
    }, data);
    await page.unroute('**/__seed');

    await page.goto('/tasks');
    const card = taskCard(page, 'Saved task');
    await expect(card.getByText('Project: Saved Project')).toBeVisible();

    await card.getByRole('button', { name: 'Edit task: Saved task' }).click();
    const editDialog = page.getByRole('dialog', { name: 'Edit Task' });
    await expect(editDialog.getByLabel('Project')).toHaveValue('saved-project');
    await editDialog.getByLabel('Title').fill('Saved task edited');
    await editDialog.getByRole('button', { name: 'Save Task' }).click();
    await expect(editDialog).toBeHidden();
    await page.reload();

    const editedCard = taskCard(page, 'Saved task edited');
    await expect(editedCard.getByText('Project: Saved Project')).toBeVisible();
    const saved = await readSavedData(page);
    expect(saved.tasks[0].projectId).toBe('saved-project');

    await page.goto('/projects/saved-project');
    await expect(page.getByRole('heading', { level: 1, name: 'Saved Project' })).toBeVisible();
    await expect(page.getByText('0% (0/1 task)')).toBeVisible();
  });

  test('deleting a learning plan keeps the task signed to its project', async ({ page }) => {
    await createProjectViaUi(page, { title: 'Keep Project', startDate: '2026-12-29' });
    await createPlanViaUi(page, {
      title: 'Delete plan later',
      category: 'Frontend',
      startDate: '2026-12-27',
    });
    const planId = await openPlanFromMyLearning(page, 'Delete plan later');
    await page.getByRole('button', { name: 'Add Task', exact: true }).click();
    const taskDialog = page.getByRole('dialog', { name: 'New Task' });
    await taskDialog.getByLabel('Title').fill('Linked to both');
    await taskDialog.getByLabel('Project').selectOption({ label: 'Keep Project' });
    await taskDialog.getByRole('button', { name: 'Create Task' }).click();
    await expect(taskDialog).toBeHidden();

    await page.getByRole('button', { name: 'Delete Plan', exact: true }).click();
    const confirm = page.getByRole('dialog', { name: 'Delete plan “Delete plan later”?' });
    await confirm.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page).toHaveURL(/\/learning$/);

    await page.goto('/tasks');
    const card = taskCard(page, 'Linked to both');
    await expect(card.getByText('Project: Keep Project')).toBeVisible();
    await expect(card.getByText('No learning link')).toBeVisible();
    const saved = await readSavedData(page);
    expect(saved.plans.find((plan) => plan.id === planId)).toBeUndefined();
    expect(saved.tasks[0].projectId).toBe(saved.projects[0].id);
    expect(saved.tasks[0].planId).toBeNull();
  });
});
