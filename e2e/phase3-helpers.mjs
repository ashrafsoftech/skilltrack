/* Shared UI flows for Phase 3 Playwright tests. */

import { expect } from '@playwright/test';

export function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function projectCard(page, projectTitle) {
  return page
    .locator('article')
    .filter({ has: page.getByRole('link', { name: projectTitle, exact: true }) });
}

export async function openNewProjectDialog(page) {
  await page.getByRole('button', { name: 'New Project', exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Create Project' });
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function createProjectViaUi(
  page,
  {
    title,
    description = '',
    startDate = '',
    targetDate = '',
    status = '',
    technologies = '',
    repoUrl = '',
    liveUrl = '',
  }
) {
  if (!page.url().includes('/projects')) {
    await page.goto('/projects');
  }
  const dialog = await openNewProjectDialog(page);
  await dialog.getByLabel('Title').fill(title);
  if (description) {
    await dialog.getByLabel('Description').fill(description);
  }
  if (startDate) {
    await dialog.getByLabel('Start date').fill(startDate);
  }
  if (targetDate) {
    await dialog.getByLabel('Target date').fill(targetDate);
  }
  if (status) {
    await dialog.getByLabel('Status').selectOption(status);
  }
  if (technologies) {
    await dialog.getByLabel('Technologies').fill(technologies);
  }
  if (repoUrl) {
    await dialog.getByLabel('Repository URL').fill(repoUrl);
  }
  if (liveUrl) {
    await dialog.getByLabel('Live URL').fill(liveUrl);
  }
  await dialog.getByRole('button', { name: 'Create Project' }).click();
  await expect(dialog).toBeHidden();
}

export async function openProjectFromMyProjects(page, projectTitle) {
  await page.goto('/projects');
  await page.getByRole('link', { name: projectTitle, exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/[^/]+$/);
  await expect(page.getByRole('heading', { level: 1, name: projectTitle })).toBeVisible();
  return page.url().split('/').pop();
}

export async function readSavedData(page) {
  return page.evaluate(() => JSON.parse(window.localStorage.getItem('skilltrack:v1')).data);
}
