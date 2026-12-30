/* Shared helpers for Phase 4 Playwright tests. */

import { expect } from '@playwright/test';
import { addSkillViaUi, createPlanViaUi, openPlanFromMyLearning, skillCard } from './helpers.mjs';

export async function seedAppData(page, data) {
  await page.route('**/__seed', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html><body></body></html>',
    })
  );
  await page.goto('/__seed');
  await page.evaluate((savedData) => {
    window.localStorage.setItem(
      'skilltrack:v1',
      JSON.stringify({ schemaVersion: 1, data: savedData })
    );
    window.localStorage.removeItem('skilltrack:theme');
  }, data);
  await page.unroute('**/__seed');
  await page.goto('/');
  await page.waitForLoadState('networkidle');
}

export async function createPlanWithSkills(
  page,
  { planTitle, skills = [], completedSkills = [], completePlan = false }
) {
  await createPlanViaUi(page, {
    title: planTitle,
    category: 'Frontend',
    startDate: '2026-12-28',
  });
  const planId = await openPlanFromMyLearning(page, planTitle);

  for (const skillTitle of skills) {
    await addSkillViaUi(page, skillTitle);
  }
  for (const skillTitle of completedSkills) {
    await skillCard(page, skillTitle)
      .getByRole('checkbox', { name: `Mark ${skillTitle} complete` })
      .check();
  }
  if (completePlan) {
    await page.getByRole('button', { name: 'Mark Completed', exact: true }).click();
  }

  return planId;
}

export async function completeTaskViaUi(page, title) {
  await page.goto('/tasks');
  await page.getByRole('checkbox', { name: `Mark ${title} complete` }).check();
  await expect(page.getByRole('checkbox', { name: `Mark ${title} pending` })).toBeChecked();
}

export function weeklyActivityRow(page, dayLabel) {
  return page
    .locator('figure table tbody tr')
    .filter({ has: page.locator('th', { hasText: dayLabel }) });
}
