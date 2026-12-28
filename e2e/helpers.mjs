/* Shared UI flows for Phase 1 Playwright tests. */

import { expect } from '@playwright/test';

export async function createPlanViaUi(
  page,
  {
    title,
    description = '',
    category = 'Frontend',
    startDate = '2026-12-27',
    targetDate = '',
  }
) {
  await page.goto('/learning');
  await page.getByRole('button', { name: 'New Learning Plan' }).click();
  const dialog = page.getByRole('dialog', { name: 'New learning plan' });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Title').fill(title);
  if (description) {
    await dialog.getByLabel('Description').fill(description);
  }
  await dialog.getByLabel('Category').fill(category);
  await dialog.getByLabel('Start date').fill(startDate);
  if (targetDate) {
    await dialog.getByLabel('Target date').fill(targetDate);
  }
  await dialog.getByRole('button', { name: 'Create plan' }).click();
  await expect(dialog).toBeHidden();
}

export async function openPlanFromMyLearning(page, title) {
  await page.goto('/learning');
  await page.getByRole('link', { name: title, exact: true }).click();
  await expect(page).toHaveURL(/\/learning\/[^/]+$/);
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  return page.url().split('/').pop();
}

// Adds the Frontend Development roadmap through the real UI and opens its plan.
export async function addFrontendRoadmapAndOpenPlan(page) {
  await page.goto('/roadmaps');
  const card = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Frontend Development' }) });
  await card.getByRole('button', { name: 'Add to My Learning' }).click();
  await expect(page.getByText('Added “Frontend Development” to My Learning.')).toBeVisible();

  await page.goto('/learning');
  await page.getByRole('link', { name: 'Frontend Development', exact: true }).click();
  await expect(page).toHaveURL(/\/learning\/[^/]+$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Frontend Development' })).toBeVisible();
  return page.url().split('/').pop();
}

export function skillCard(page, skillTitle) {
  return page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: skillTitle, exact: true }) });
}

export async function addSkillViaUi(page, title) {
  await page.getByRole('button', { name: 'Add Skill', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Add skill' });
  await dialog.getByLabel('Skill title').fill(title);
  await dialog.getByRole('button', { name: 'Add skill', exact: true }).click();
  await expect(dialog).toBeHidden();
}

export async function addTopicViaUi(page, skillTitle, topicTitle) {
  const card = skillCard(page, skillTitle);
  await card.getByRole('button', { name: 'Add Topic', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Add topic' });
  await dialog.getByLabel('Topic title').fill(topicTitle);
  await dialog.getByRole('button', { name: 'Add topic', exact: true }).click();
  await expect(dialog).toBeHidden();
}

export async function expandSkill(page, skillTitle) {
  const card = skillCard(page, skillTitle);
  const toggle = card.getByRole('button', { name: `Show topics for ${skillTitle}` });
  if (await toggle.isVisible()) {
    await toggle.click();
  }
  await expect(card.getByRole('button', { name: `Hide topics for ${skillTitle}` })).toBeVisible();
}
