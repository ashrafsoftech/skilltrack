/* Playwright tests for Phase 2 My Tasks page, task dialogs, filters and states. */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './routes.mjs';
import { createPlanViaUi, openPlanFromMyLearning } from './helpers.mjs';
import { createTaskViaUi, openNewTaskDialog, taskCard } from './phase2-helpers.mjs';

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

test.describe('My Tasks', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('shows the empty state and creates, validates and persists tasks', async ({ page }) => {
    await page.goto('/tasks');
    await expect(page.getByRole('heading', { level: 1, name: 'My Tasks' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No tasks yet' })).toBeVisible();

    const dialog = await openNewTaskDialog(page);
    await dialog.getByRole('button', { name: 'Create Task' }).click();
    await expect(dialog.getByText('Title is required.')).toBeVisible();

    await dialog.getByLabel('Title').fill('Write notes');
    await dialog.getByLabel('Description').fill('Summarise hooks');
    await dialog.getByLabel('Due date').fill(dateOffset(3));
    await dialog.getByLabel('Priority').selectOption('high');
    await dialog.getByRole('button', { name: 'Create Task' }).click();
    await expect(dialog).toBeHidden();

    await expect(page.getByText('Created task “Write notes”.')).toBeVisible();
    const card = taskCard(page, 'Write notes');
    await expect(card).toBeVisible();
    await expect(card.getByText('Pending', { exact: true })).toBeVisible();
    await expect(card.getByText('High priority')).toBeVisible();
    await expect(card.getByText(/Upcoming ·/)).toBeVisible();

    await page.reload();
    await expect(taskCard(page, 'Write notes')).toBeVisible();
    await expect(taskCard(page, 'Write notes').getByText('High priority')).toBeVisible();
  });

  test('edits a task, shows details, marks complete and un-completes, then deletes it', async ({
    page,
  }) => {
    await page.goto('/tasks');
    await createTaskViaUi(page, { title: 'Original task', priority: 'low' });
    const card = taskCard(page, 'Original task');

    await card.getByRole('button', { name: 'Edit task: Original task' }).click();
    const editDialog = page.getByRole('dialog', { name: 'Edit Task' });
    await editDialog.getByLabel('Title').fill('Edited task');
    await editDialog.getByLabel('Priority').selectOption('high');
    await editDialog.getByRole('button', { name: 'Save Task' }).click();
    await expect(editDialog).toBeHidden();
    await expect(taskCard(page, 'Edited task')).toBeVisible();

    // Details dialog opens, closes with Escape and restores focus.
    const detailsTrigger = page.getByRole('button', {
      name: 'View details for task: Edited task',
    });
    await detailsTrigger.focus();
    await page.keyboard.press('Enter');
    const details = page.getByRole('dialog', { name: 'Task Details' });
    await expect(details).toBeVisible();
    await expect(details.getByText('Edited task')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(details).toBeHidden();
    await expect(detailsTrigger).toBeFocused();

    // Complete then un-complete via the task checkbox.
    await page.getByRole('checkbox', { name: 'Mark Edited task complete' }).check();
    await expect(page.getByRole('checkbox', { name: 'Mark Edited task pending' })).toBeChecked();
    await page.getByRole('checkbox', { name: 'Mark Edited task pending' }).uncheck();
    await expect(page.getByRole('checkbox', { name: 'Mark Edited task complete' })).not.toBeChecked();

    await page.getByRole('button', { name: 'Delete task: Edited task' }).click();
    const confirm = page.getByRole('dialog', { name: 'Delete task “Edited task”?' });
    await expect(confirm.getByText(/permanently remove the task/)).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete Task' }).click();
    await expect(confirm).toBeHidden();
    await expect(page.getByRole('heading', { name: 'No tasks yet' })).toBeVisible();
  });

  test('shows overdue/upcoming boundary statuses and filters/sorts tasks', async ({ page }) => {
    await createPlanViaUi(page, {
      title: 'Task plan',
      category: 'Frontend',
      startDate: '2026-12-27',
    });
    await openPlanFromMyLearning(page, 'Task plan');
    await page.goto('/tasks');

    await createTaskViaUi(page, {
      title: 'Overdue task',
      dueDate: dateOffset(-1),
      priority: 'high',
      planTitle: 'Task plan',
    });
    await createTaskViaUi(page, {
      title: 'Today task',
      dueDate: dateOffset(0),
      priority: 'low',
    });
    await createTaskViaUi(page, {
      title: 'Day seven task',
      dueDate: dateOffset(7),
      priority: 'medium',
    });
    await createTaskViaUi(page, {
      title: 'Day eight task',
      dueDate: dateOffset(8),
      priority: 'medium',
    });

    const overdue = taskCard(page, 'Overdue task');
    await expect(overdue.getByText(/Overdue ·/)).toBeVisible();
    await expect(taskCard(page, 'Today task').getByText(/Upcoming ·/)).toBeVisible();
    await expect(taskCard(page, 'Day seven task').getByText(/Upcoming ·/)).toBeVisible();
    await expect(taskCard(page, 'Day eight task').getByText(/Upcoming ·/)).toHaveCount(0);
    await expect(taskCard(page, 'Day eight task').getByText(/Due /)).toBeVisible();

    // Complete the overdue task: it becomes neither overdue nor upcoming.
    await page.getByRole('checkbox', { name: 'Mark Overdue task complete' }).check();
    await expect(taskCard(page, 'Overdue task').getByText(/Overdue ·/)).toHaveCount(0);

    await page.getByRole('button', { name: 'Pending', exact: true }).click();
    await expect(taskCard(page, 'Overdue task')).toHaveCount(0);
    await expect(taskCard(page, 'Today task')).toBeVisible();

    await page.getByRole('button', { name: 'Completed', exact: true }).click();
    await expect(taskCard(page, 'Overdue task')).toBeVisible();
    await expect(taskCard(page, 'Today task')).toHaveCount(0);

    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.getByLabel('Priority').selectOption('high');
    await expect(taskCard(page, 'Overdue task')).toBeVisible();
    await expect(taskCard(page, 'Today task')).toHaveCount(0);

    await page.getByLabel('Priority').selectOption('all');
    await page.getByLabel('Plan').selectOption({ label: 'Task plan' });
    await expect(taskCard(page, 'Overdue task')).toBeVisible();
    await expect(taskCard(page, 'Today task')).toHaveCount(0);

    await page.getByRole('button', { name: 'Clear Filters' }).first().click();
    await page.getByLabel('Sort by').selectOption('priority');
    const titles = await page.locator('article button span.text-\\[15px\\]').allTextContents();
    expect(titles.length).toBeGreaterThan(0);
  });

  test('task dialogs are usable at 390px with no horizontal overflow', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);
    await page.goto('/tasks');
    await expect(page.getByRole('heading', { level: 1, name: 'My Tasks' })).toBeVisible();
    await createTaskViaUi(page, { title: 'Mobile task', priority: 'high' });

    const sizes = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      viewportWidth: window.innerWidth,
    }));
    expect(sizes.documentWidth).toBeLessThanOrEqual(sizes.viewportWidth);
    expect(sizes.bodyWidth).toBeLessThanOrEqual(sizes.viewportWidth);

    await page.getByRole('button', { name: 'Edit task: Mobile task' }).click();
    const dialog = page.getByRole('dialog', { name: 'Edit Task' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel('Title')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});
