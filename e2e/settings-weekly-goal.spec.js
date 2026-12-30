/* Playwright tests for Phase 4 Settings weekly goal and Achievements copy. */

import { expect, test } from '@playwright/test';
import { createTaskViaUi } from './phase2-helpers.mjs';
import { readSavedData } from './phase3-helpers.mjs';
import { completeTaskViaUi } from './phase4-helpers.mjs';
import { VIEWPORTS } from './routes.mjs';

test.describe('Settings weekly learning goal', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('validates, saves, persists and updates Dashboard/Progress; target 0 is a no-target state', async ({
    page,
  }) => {
    await page.goto('/settings');
    await expect(page.getByRole('heading', { level: 1, name: 'Profile & Settings' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Theme' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Weekly learning goal' })).toBeVisible();
    await expect(page.getByText('Profile details are coming later')).toBeVisible();

    const input = page.getByLabel('Weekly target (learning tasks)');
    await expect(input).toHaveValue('5');
    await expect(
      page.getByText(/Monday through Sunday \(local date, up to today\)/)
    ).toBeVisible();
    await expect(page.getByText(/Future-dated tasks, project-only tasks/)).toBeVisible();

    const saveButton = page.getByRole('button', { name: 'Save goal' });
    const errorText = page.getByText('Enter a whole number from 0 to 99.');

    await input.fill('');
    await saveButton.click();
    await expect(errorText).toBeVisible();
    await input.fill('100');
    await saveButton.click();
    await expect(errorText).toBeVisible();
    await input.fill('1.5');
    await saveButton.click();
    await expect(errorText).toBeVisible();

    let raw = await page.evaluate(() => window.localStorage.getItem('skilltrack:v1'));
    expect(raw).toBeNull();
    let saved;

    await input.fill('7');
    await saveButton.click();
    await expect(page.getByText('Weekly goal saved.')).toBeVisible();
    await expect(errorText).toHaveCount(0);
    await expect(input).toHaveValue('7');

    saved = await readSavedData(page);
    expect(saved.settings.weeklyGoal.target).toBe(7);
    expect(saved.settings.theme).toBe('system');
    expect(saved.activity).toHaveLength(0);

    await page.reload();
    await expect(page.getByLabel('Weekly target (learning tasks)')).toHaveValue('7');

    await page.goto('/');
    await expect(page.getByText('0 of 7 completed learning tasks this week')).toBeVisible();
    await page.goto('/progress');
    await expect(page.getByText('0 of 7 completed learning tasks this week')).toBeVisible();

    // Target 0 means no weekly target set: real count shown, no goal claim/progress bar.
    await page.goto('/settings');
    await page.getByLabel('Weekly target (learning tasks)').fill('0');
    await page.getByRole('button', { name: 'Save goal' }).click();
    await expect(page.getByText('Weekly goal saved.')).toBeVisible();
    saved = await readSavedData(page);
    expect(saved.settings.weeklyGoal.target).toBe(0);
    expect(saved.activity).toHaveLength(0);

    await page.goto('/');
    const goalSection = page.locator('section[aria-labelledby="dashboard-weekly-goal-heading"]');
    await expect(goalSection.getByText('No weekly target set')).toBeVisible();
    await expect(goalSection.getByText('0 completed learning tasks this week')).toBeVisible();
    await expect(goalSection.getByText('Goal met')).toHaveCount(0);
    await expect(goalSection.getByRole('progressbar')).toHaveCount(0);

    // A completed task with no project counts as a weekly learning task.
    await page.goto('/tasks');
    await createTaskViaUi(page, { title: 'Zero target task' });
    await completeTaskViaUi(page, 'Zero target task');
    await page.goto('/');
    await expect(goalSection.getByText('No weekly target set')).toBeVisible();
    await expect(goalSection.getByText('1 completed learning tasks this week')).toBeVisible();
    await expect(goalSection.getByText('Goal met')).toHaveCount(0);
    await expect(goalSection.getByRole('progressbar')).toHaveCount(0);
  });
});

test('Achievements remains an honest placeholder with weekly-goals wording removed', async ({
  page,
}) => {
  await page.goto('/achievements');
  await expect(page.getByRole('heading', { level: 1, name: 'Achievements' })).toBeVisible();
  await expect(page.getByText('Achievements are planned for a later release')).toBeVisible();
  await expect(page.getByText('Learning streaks, badges and milestones')).toBeVisible();
  await expect(page.getByText(/weekly goals/i)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /achievement/i })).toHaveCount(0);
});
