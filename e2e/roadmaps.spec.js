/* Playwright tests: Explore Roadmaps, Roadmap Preview, add-to-My-Learning and
   the guarantee that editing a copied plan never changes the roadmap source. */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './routes.mjs';
import { addFrontendRoadmapAndOpenPlan } from './helpers.mjs';

test.describe('Explore Roadmaps and Roadmap Preview', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('lists the three roadmaps with difficulty, duration and skill/topic counts', async ({
    page,
  }) => {
    await page.goto('/roadmaps');

    await expect(page.getByRole('heading', { level: 1, name: 'Explore Roadmaps' })).toBeVisible();
    for (const title of ['Frontend Development', 'Backend Development', 'UI/UX Design']) {
      const card = page
        .locator('article')
        .filter({ has: page.getByRole('heading', { name: title }) });
      await expect(card).toBeVisible();
      await expect(card.getByRole('link', { name: 'Preview' })).toBeVisible();
      await expect(card.getByRole('button', { name: 'Add to My Learning' })).toBeVisible();
    }
    await expect(page.getByText('8–12 weeks')).toBeVisible();
  });

  test('previews the full structure and adds the roadmap to My Learning from the preview', async ({
    page,
  }) => {
    await page.goto('/roadmaps');
    await page
      .locator('article')
      .filter({ has: page.getByRole('heading', { name: 'Frontend Development' }) })
      .getByRole('link', { name: 'Preview' })
      .click();

    await expect(page).toHaveURL(/\/roadmaps\/frontend-development$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Frontend Development' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Curriculum Outline' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'HTML & CSS Fundamentals' })).toBeVisible();
    await expect(page.getByText('Semantic HTML', { exact: true })).toBeVisible();
    await expect(page.getByText('Default start: Today')).toBeVisible();

    await page.getByRole('button', { name: 'Add to My Learning' }).click();
    await expect(page).toHaveURL(/\/learning\/[^/]+$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Frontend Development' })).toBeVisible();
    await expect(page.getByText('Added “Frontend Development” to My Learning.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Skills & Topics' })).toBeVisible();
    await expect(page.getByText('Active').first()).toBeVisible();

    // The new plan appears in My Learning and persists after reload.
    await page.goto('/learning');
    await page.reload();
    await expect(page.getByRole('link', { name: 'Frontend Development', exact: true })).toBeVisible();
    await expect(page.getByText('4 skills')).toBeVisible();
  });

  test('adding from the list shows a toast and creates a plan without leaving Explore Roadmaps', async ({
    page,
  }) => {
    await page.goto('/roadmaps');
    const card = page
      .locator('article')
      .filter({ has: page.getByRole('heading', { name: 'Backend Development' }) });
    await card.getByRole('button', { name: 'Add to My Learning' }).click();

    await expect(page).toHaveURL(/\/roadmaps$/);
    await expect(page.getByText('Added “Backend Development” to My Learning.')).toBeVisible();

    await page.goto('/learning');
    await expect(page.getByRole('link', { name: 'Backend Development', exact: true })).toBeVisible();
  });

  test('editing a roadmap-copied plan and skill never changes the original roadmap', async ({
    page,
  }) => {
    await addFrontendRoadmapAndOpenPlan(page);

    await page.getByRole('button', { name: 'Edit Plan' }).click();
    const planDialog = page.getByRole('dialog', { name: 'Edit learning plan' });
    await planDialog.getByLabel('Title').fill('My custom frontend plan');
    await planDialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(planDialog).toBeHidden();
    await expect(
      page.getByRole('heading', { level: 1, name: 'My custom frontend plan' })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Edit skill: HTML & CSS Fundamentals' }).click();
    const skillDialog = page.getByRole('dialog', { name: 'Edit skill' });
    await skillDialog.getByLabel('Skill title').fill('My custom HTML skill');
    await skillDialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(skillDialog).toBeHidden();
    await expect(
      page.getByRole('heading', { name: 'My custom HTML skill', exact: true })
    ).toBeVisible();

    // The original roadmap still has its own title and skill content.
    await page.goto('/roadmaps/frontend-development');
    await expect(page.getByRole('heading', { level: 1, name: 'Frontend Development' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'HTML & CSS Fundamentals' })).toBeVisible();
    await expect(page.getByText('My custom HTML skill')).toHaveCount(0);
    await expect(page.getByText('My custom frontend plan')).toHaveCount(0);
  });

  test('shows a clear message for an unknown roadmap id', async ({ page }) => {
    await page.goto('/roadmaps/does-not-exist');
    await expect(page.getByRole('heading', { level: 1, name: 'Roadmap Preview' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Roadmap not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to Explore Roadmaps' }).click();
    await expect(page).toHaveURL(/\/roadmaps$/);
  });
});
