/* Playwright tests for Phase 2 delete cascades and layout/console checks. */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './routes.mjs';
import {
  addFrontendRoadmapAndOpenPlan,
  createPlanViaUi,
  expandSkill,
  openPlanFromMyLearning,
  skillCard,
} from './helpers.mjs';
import { createResourceViaUi, createTaskViaUi, resourceCard, taskCard } from './phase2-helpers.mjs';

test('deleting a topic with resources and linked tasks shows cascade wording, removes resources and keeps tasks', async ({
  page,
}) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  await createPlanViaUi(page, {
    title: 'Cascade plan',
    category: 'Frontend',
    startDate: '2026-12-27',
  });
  await openPlanFromMyLearning(page, 'Cascade plan');
  await page.getByRole('button', { name: 'Add Skill', exact: true }).click();
  const skillDialog = page.getByRole('dialog', { name: 'Add skill' });
  await skillDialog.getByLabel('Skill title').fill('Cascade skill');
  await skillDialog.getByRole('button', { name: 'Add skill', exact: true }).click();
  await expect(skillDialog).toBeHidden();

  await skillCard(page, 'Cascade skill').getByRole('button', { name: 'Add Topic', exact: true }).click();
  const topicDialog = page.getByRole('dialog', { name: 'Add topic' });
  await topicDialog.getByLabel('Topic title').fill('Cascade topic');
  await topicDialog.getByRole('button', { name: 'Add topic', exact: true }).click();
  await expect(topicDialog).toBeHidden();
  await expandSkill(page, 'Cascade skill');

  await createResourceViaUi(page, {
    title: 'Topic resource',
    type: 'article',
    url: 'https://example.com/t',
    skillTitle: 'Cascade skill',
    topicTitle: 'Cascade topic',
  });
  await page.getByRole('button', { name: 'Add Task', exact: true }).click();
  const taskDialog = page.getByRole('dialog', { name: 'New Task' });
  await taskDialog.getByLabel('Title').fill('Topic task');
  await taskDialog.getByLabel('Skill').selectOption({ label: 'Cascade skill' });
  await taskDialog.getByLabel('Topic').selectOption({ label: 'Cascade topic' });
  await taskDialog.getByRole('button', { name: 'Create Task' }).click();
  await expect(taskDialog).toBeHidden();

  // Delete the topic and check the cascade wording.
  const row = page.locator('li').filter({ hasText: 'Cascade topic' });
  await row.hover();
  await row.getByRole('button', { name: 'Delete topic: Cascade topic' }).click();
  const confirm = page.getByRole('dialog', { name: 'Delete topic “Cascade topic”?' });
  await expect(confirm).toBeVisible();
  await expect(confirm.getByText(/1 resource will be permanently removed/)).toBeVisible();
  await expect(confirm.getByText(/1 task will be kept; its topic link will be cleared/)).toBeVisible();
  await confirm.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(confirm).toBeHidden();
  await expect(resourceCard(page, 'Topic resource')).toHaveCount(0);

  await page.goto('/tasks');
  const task = taskCard(page, 'Topic task');
  await expect(task).toBeVisible();
  await expect(task).toContainText('Skill: Cascade skill');
});

for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
  for (const colorScheme of ['light', 'dark']) {
    test(`Phase 2 pages have no overflow or console errors at ${viewportName} in ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme });

      const errors = [];
      page.on('console', (message) => {
        if (message.type() === 'error') {
          errors.push(message.text());
        }
      });
      page.on('pageerror', (error) => errors.push(error.message));

      const planId = await addFrontendRoadmapAndOpenPlan(page);
      await createResourceViaUi(page, {
        title: 'Plan resource',
        type: 'article',
        url: 'https://example.com/r',
      });
      await page.goto('/tasks');
      await expect(page.getByRole('heading', { level: 1, name: 'My Tasks' })).toBeVisible();
      await createTaskViaUi(page, { title: 'Layout task', priority: 'high' });

      for (const route of ['/tasks', `/learning/${planId}`]) {
        await page.goto(route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const sizes = await page.evaluate(() => ({
          documentWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          viewportWidth: window.innerWidth,
        }));
        expect(sizes.documentWidth, `${route} document width`).toBeLessThanOrEqual(
          sizes.viewportWidth
        );
        expect(sizes.bodyWidth, `${route} body width`).toBeLessThanOrEqual(sizes.viewportWidth);
      }
      expect(errors).toEqual([]);
    });
  }
}
