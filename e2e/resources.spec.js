/* Playwright tests for Phase 2 resources, recommended resources and the
   Learning Details Add Task entry point. */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './routes.mjs';
import { addFrontendRoadmapAndOpenPlan, expandSkill } from './helpers.mjs';
import {
  createResourceViaUi,
  openResourceDialog,
  resourceCard,
  taskCard,
} from './phase2-helpers.mjs';

test.describe('Learning Details Phase 2 additions', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('adds plan, skill and topic resources with validation, completes and deletes them', async ({
    page,
  }) => {
    await addFrontendRoadmapAndOpenPlan(page);
    await expect(page.getByRole('heading', { name: 'Resources', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No resources added yet' })).toBeVisible();

    // Validation: title required and URL required for non-notes.
    await page.getByRole('button', { name: 'Add Resource' }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Add Resource' });
    await dialog.getByRole('button', { name: 'Add Resource' }).click();
    await expect(dialog.getByText('Title is required.')).toBeVisible();
    await expect(dialog.getByText('A URL is required for non-note resources.')).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();

    // Plan-level resource.
    await createResourceViaUi(page, {
      title: 'Plan article',
      type: 'article',
      url: 'https://example.com/article',
      description: 'Plan level reading',
    });
    let card = resourceCard(page, 'Plan article');
    await expect(card).toBeVisible();
    await expect(card.getByText('Plan', { exact: true })).toBeVisible();
    await expect(card.getByText('Saved', { exact: true })).toBeVisible();
    const link = card.getByRole('link', { name: /Plan article/ });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);

    // Skill-level resource.
    await createResourceViaUi(page, {
      title: 'Skill video',
      type: 'video',
      url: 'https://example.com/video',
      skillTitle: 'HTML & CSS Fundamentals',
    });
    card = resourceCard(page, 'Skill video');
    await expect(card.getByText('Skill: HTML & CSS Fundamentals')).toBeVisible();

    // Topic-level resource.
    await expandSkill(page, 'HTML & CSS Fundamentals');
    await createResourceViaUi(page, {
      title: 'Topic note',
      type: 'note',
      skillTitle: 'HTML & CSS Fundamentals',
      topicTitle: 'Semantic HTML',
    });
    card = resourceCard(page, 'Topic note');
    await expect(card.getByText('Topic: Semantic HTML')).toBeVisible();

    // Complete a resource, persistence and toggle.
    await card.getByRole('button', { name: 'Mark resource completed: Topic note' }).click();
    await expect(card.getByText('Completed', { exact: true })).toBeVisible();
    await page.reload();
    card = resourceCard(page, 'Topic note');
    await expect(card.getByText('Completed', { exact: true })).toBeVisible();
    await card.getByRole('button', { name: 'Mark resource saved: Topic note' }).click();
    await expect(card.getByText('Saved', { exact: true })).toBeVisible();

    // Edit resource.
    await card.getByRole('button', { name: 'Edit resource: Topic note' }).click();
    const editDialog = page.getByRole('dialog', { name: 'Edit Resource' });
    await editDialog.getByLabel('Title').fill('Edited topic note');
    await editDialog.getByRole('button', { name: 'Save Resource' }).click();
    await expect(editDialog).toBeHidden();
    await expect(resourceCard(page, 'Edited topic note')).toBeVisible();

    // Delete resource with confirmation wording.
    await resourceCard(page, 'Edited topic note')
      .getByRole('button', { name: 'Delete resource: Edited topic note' })
      .click();
    const confirm = page.getByRole('dialog', { name: 'Delete resource “Edited topic note”?' });
    await expect(confirm.getByText(/permanently remove the resource/)).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(confirm).toBeHidden();
    await expect(resourceCard(page, 'Edited topic note')).toHaveCount(0);
  });

  test('shows category-matched recommended resources read-only and an honest empty state', async ({
    page,
  }) => {
    await addFrontendRoadmapAndOpenPlan(page);
    const recommendedHeading = page.getByRole('heading', { name: 'Recommended Resources' });
    await expect(recommendedHeading).toBeVisible();
    await expect(page.getByText('Curated for Frontend')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'MDN Web Docs' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Add to My Resources/i })).toHaveCount(0);

    // A plan with an unmatched category shows the honest empty state.
    await page.goto('/learning');
    await page.getByRole('button', { name: 'New Learning Plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'New learning plan' });
    await dialog.getByLabel('Title').fill('Mathematics plan');
    await dialog.getByLabel('Category').fill('Mathematics');
    await dialog.getByRole('button', { name: 'Create plan' }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole('link', { name: 'Mathematics plan', exact: true }).click();
    await expect(page.getByText('No curated recommendations available for this category yet.')).toBeVisible();
  });

  test('Add Task entry point on Learning Details pre-links the plan and creates a task on /tasks', async ({
    page,
  }) => {
    await addFrontendRoadmapAndOpenPlan(page);

    await page.getByRole('button', { name: 'Add Task', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'New Task' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel('Learning plan')).toHaveValue(/.+/);
    const selectedPlan = await dialog.getByLabel('Learning plan').inputValue();
    expect(selectedPlan.length).toBeGreaterThan(0);

    await dialog.getByLabel('Title').fill('Learning details task');
    await dialog.getByLabel('Skill').selectOption({ label: 'HTML & CSS Fundamentals' });
    await dialog.getByLabel('Topic').selectOption({ label: 'Semantic HTML' });
    await dialog.getByRole('button', { name: 'Create Task' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('Created task “Learning details task”.')).toBeVisible();

    // Full task management remains on /tasks.
    await page.goto('/tasks');
    const card = taskCard(page, 'Learning details task');
    await expect(card).toBeVisible();
    await expect(card.getByText('Topic: Semantic HTML')).toBeVisible();

    // No task-management list is duplicated in Learning Details.
    await page.goto('/learning');
    await page.getByRole('link', { name: 'Frontend Development', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Learning details task' })).toHaveCount(0);

    // Skill-level Add Task pre-sets the skill and logs only one creation.
    await page.getByRole('button', { name: 'Add task for skill: HTML & CSS Fundamentals' }).click();
    const skillDialog = page.getByRole('dialog', { name: 'New Task' });
    await expect(skillDialog.getByLabel('Skill')).toHaveValue(/.+/);
    await skillDialog.getByLabel('Title').fill('Skill-linked task');
    await skillDialog.getByRole('button', { name: 'Create Task' }).click();
    await expect(skillDialog).toBeHidden();
    await page.goto('/tasks');
    await expect(taskCard(page, 'Skill-linked task')).toContainText('Skill: HTML & CSS Fundamentals');
  });

  test('resource dialogs and sections work at 390px without overflow', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);
    await addFrontendRoadmapAndOpenPlan(page);
    await expect(page.getByRole('heading', { name: 'Resources', exact: true })).toBeVisible();
    await createResourceViaUi(page, {
      title: 'Mobile resource',
      type: 'article',
      url: 'https://example.com',
    });
    const dialog = await openResourceDialog(page);
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    const sizes = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      viewportWidth: window.innerWidth,
    }));
    expect(sizes.documentWidth).toBeLessThanOrEqual(sizes.viewportWidth);
    expect(sizes.bodyWidth).toBeLessThanOrEqual(sizes.viewportWidth);
  });
});
