/* Shared UI flows for Phase 2 Playwright tests. */

import { expect } from '@playwright/test';

export function taskCard(page, taskTitle) {
  return page
    .locator('article')
    .filter({ has: page.getByRole('button', { name: taskTitle, exact: true }) });
}

export async function openNewTaskDialog(page, buttonName = 'New Task') {
  await page.getByRole('button', { name: buttonName, exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'New Task' });
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function createTaskViaUi(
  page,
  {
    title,
    description = '',
    dueDate = '',
    priority = 'medium',
    planTitle = '',
    skillTitle = '',
    topicTitle = '',
    projectTitle = '',
    opener = 'New Task',
  }
) {
  const dialog = await openNewTaskDialog(page, opener);
  await dialog.getByLabel('Title').fill(title);
  if (description) {
    await dialog.getByLabel('Description').fill(description);
  }
  if (dueDate) {
    await dialog.getByLabel('Due date').fill(dueDate);
  }
  await dialog.getByLabel('Priority').selectOption(priority);
  if (planTitle) {
    await dialog.getByLabel('Learning plan').selectOption({ label: planTitle });
  }
  if (skillTitle) {
    await dialog.getByLabel('Skill').selectOption({ label: skillTitle });
  }
  if (topicTitle) {
    await dialog.getByLabel('Topic').selectOption({ label: topicTitle });
  }
  if (projectTitle) {
    await dialog.getByLabel('Project').selectOption({ label: projectTitle });
  }
  await dialog.getByRole('button', { name: 'Create Task' }).click();
  await expect(dialog).toBeHidden();
}

export async function openResourceDialog(page) {
  await page.getByRole('button', { name: 'Add Resource' }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Add Resource' });
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function createResourceViaUi(
  page,
  { title, type = 'article', url = '', description = '', skillTitle = '', topicTitle = '' }
) {
  const dialog = await openResourceDialog(page);
  await dialog.getByLabel('Title').fill(title);
  await dialog.getByLabel('Type').selectOption(type);
  if (url) {
    await dialog.getByLabel('URL').fill(url);
  }
  if (description) {
    await dialog.getByLabel('Description').fill(description);
  }
  if (skillTitle) {
    await dialog.getByLabel('Skill').selectOption({ label: skillTitle });
  }
  if (topicTitle) {
    await dialog.getByLabel('Topic').selectOption({ label: topicTitle });
  }
  await dialog.getByRole('button', { name: 'Add Resource' }).click();
  await expect(dialog).toBeHidden();
}

export function resourceCard(page, title) {
  return page.locator('article').filter({ hasText: title });
}
