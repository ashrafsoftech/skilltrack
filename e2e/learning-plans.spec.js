/* Playwright tests: My Learning plan CRUD, validation, filtering and persistence. */

import { expect, test } from '@playwright/test';
import { PAGES, VIEWPORTS } from './routes.mjs';
import { createPlanViaUi } from './helpers.mjs';

test.describe('My Learning plans', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('shows the empty state with create and Explore Roadmaps actions', async ({ page }) => {
    await page.goto('/learning');

    await expect(page.getByRole('heading', { level: 1, name: 'My Learning' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No learning plans yet' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create Plan' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Explore Roadmaps' }).last()).toBeVisible();
  });

  test('validates the plan form inline and creates a plan that persists after reload', async ({
    page,
  }) => {
    await page.goto('/learning');
    await page.getByRole('button', { name: 'New Learning Plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'New learning plan' });

    // Required fields first.
    await dialog.getByRole('button', { name: 'Create plan' }).click();
    await expect(dialog.getByText('Title is required.')).toBeVisible();
    await expect(dialog.getByText('Category is required.')).toBeVisible();

    await dialog.getByLabel('Title').fill('Learn JavaScript');
    await dialog.getByLabel('Description').fill('Core language skills');
    await dialog.getByLabel('Category').fill('Frontend');
    await dialog.getByLabel('Start date').fill('2026-12-27');
    await dialog.getByLabel('Target date').fill('2026-12-26');
    await dialog.getByRole('button', { name: 'Create plan' }).click();
    await expect(dialog.getByText('Target date must be on or after the start date.')).toBeVisible();

    await dialog.getByLabel('Target date').fill('2027-01-20');
    await dialog.getByRole('button', { name: 'Create plan' }).click();
    await expect(dialog).toBeHidden();

    await expect(page.getByText('Created plan “Learn JavaScript”.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Learn JavaScript', exact: true })).toBeVisible();
    await expect(page.getByText('No skills yet')).toBeVisible();
    await expect(page.getByText('Started: 2026-12-27')).toBeVisible();
    await expect(page.getByText('Target: 2027-01-20')).toBeVisible();

    await page.reload();
    await expect(page.getByRole('link', { name: 'Learn JavaScript', exact: true })).toBeVisible();
    await expect(page.getByText('Target: 2027-01-20')).toBeVisible();
  });

  test('edits and deletes a plan with a confirmation that explains the cascade', async ({ page }) => {
    await createPlanViaUi(page, {
      title: 'Edit and delete me',
      description: 'Temporary plan',
      category: 'Design',
      startDate: '2026-12-27',
    });

    await page.getByRole('button', { name: 'Edit plan: Edit and delete me' }).click();
    const editDialog = page.getByRole('dialog', { name: 'Edit learning plan' });
    await editDialog.getByLabel('Title').fill('Edited plan title');
    await editDialog.getByLabel('Category').fill('Backend');
    await editDialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(editDialog).toBeHidden();

    await expect(page.getByRole('link', { name: 'Edited plan title', exact: true })).toBeVisible();
    await expect(page.getByText('Backend')).toBeVisible();

    await page.reload();
    await expect(page.getByRole('link', { name: 'Edited plan title', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Delete plan: Edited plan title' }).click();
    const confirm = page.getByRole('dialog', { name: 'Delete plan “Edited plan title”?' });
    await expect(confirm).toBeVisible();
    await expect(confirm.getByText('This will permanently remove the plan. Your activity history is kept.')).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(confirm).toBeHidden();

    await expect(page.getByText('Deleted plan “Edited plan title”.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Edited plan title', exact: true })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'No learning plans yet' })).toBeVisible();
  });

  test('filters active and completed plans and allows switching back to all', async ({ page }) => {
    await createPlanViaUi(page, {
      title: 'Active plan',
      category: 'Frontend',
      startDate: '2026-12-27',
    });
    await createPlanViaUi(page, {
      title: 'Completed plan',
      category: 'Backend',
      startDate: '2026-12-27',
    });

    // Mark the second plan completed via its edit form.
    await page.getByRole('button', { name: 'Edit plan: Completed plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'Edit learning plan' });
    await dialog.getByLabel('Status').selectOption('completed');
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole('button', { name: 'Active', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Active plan', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Completed plan', exact: true })).toHaveCount(0);

    await page.getByRole('button', { name: 'Completed', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Completed plan', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Active plan', exact: true })).toHaveCount(0);

    await page.getByRole('button', { name: 'All', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Active plan', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Completed plan', exact: true })).toBeVisible();
  });

  test('plan modal closes with Escape and restores focus to the trigger', async ({ page }) => {
    await page.goto('/learning');
    const trigger = page.getByRole('button', { name: 'New Learning Plan' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'New learning plan' });
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test('My Learning and plan cards have no console errors or overflow at 390px', async ({ page }) => {
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.setViewportSize(VIEWPORTS.mobile);
  await page.goto('/learning');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    PAGES.find((item) => item.name === 'my-learning').title
  );

  const sizes = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(sizes.documentWidth).toBeLessThanOrEqual(sizes.viewportWidth);
  expect(sizes.bodyWidth).toBeLessThanOrEqual(sizes.viewportWidth);
  expect(errors).toEqual([]);
});
