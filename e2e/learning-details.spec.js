/* Playwright tests: Learning Details skills/topics, completion, delete
   confirmations and manual plan status. */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './routes.mjs';
import {
  addFrontendRoadmapAndOpenPlan,
  addSkillViaUi,
  addTopicViaUi,
  createPlanViaUi,
  expandSkill,
  openPlanFromMyLearning,
  skillCard,
} from './helpers.mjs';

test.describe('Learning Details', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
  });

  test('expands a skill and toggles topics so skill and plan completion update in the UI', async ({
    page,
  }) => {
    await addFrontendRoadmapAndOpenPlan(page);
    const card = skillCard(page, 'HTML & CSS Fundamentals');

    // Initially the topics are hidden and the skill is incomplete.
    await expect(page.getByText('Semantic HTML', { exact: true })).toHaveCount(0);
    await expect(card.getByText('0/4 topics')).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Frontend Development progress' })).toHaveAttribute(
      'aria-valuenow',
      '0'
    );

    await expandSkill(page, 'HTML & CSS Fundamentals');
    await expect(page.getByText('Semantic HTML', { exact: true })).toBeVisible();
    await expect(page.getByText('CSS box model', { exact: true })).toBeVisible();

    await page.getByRole('checkbox', { name: 'Mark Semantic HTML complete' }).check();
    await page.getByRole('checkbox', { name: 'Mark CSS box model complete' }).check();
    await expect(card.getByText('2/4 topics')).toBeVisible();
    await expect(card.getByRole('checkbox', { name: 'Mark HTML & CSS Fundamentals complete' })).not.toBeChecked();

    await page.getByRole('checkbox', { name: 'Mark Flexbox and Grid complete' }).check();
    await page.getByRole('checkbox', { name: 'Mark Responsive design complete' }).check();

    await expect(card.getByText('4/4 topics')).toBeVisible();
    await expect(
      card.getByRole('checkbox', { name: 'Mark HTML & CSS Fundamentals incomplete' })
    ).toBeChecked();
    await expect(page.getByRole('progressbar', { name: 'Frontend Development progress' })).toHaveAttribute(
      'aria-valuenow',
      '25'
    );

    // Unticking the skill checkbox bulk-uncompletes all its topics.
    await card
      .getByRole('checkbox', { name: 'Mark HTML & CSS Fundamentals incomplete' })
      .uncheck();
    await expect(card.getByText('0/4 topics')).toBeVisible();
    await expect(card.getByRole('checkbox', { name: 'Mark Semantic HTML complete' })).not.toBeChecked();
    await expect(page.getByRole('progressbar', { name: 'Frontend Development progress' })).toHaveAttribute(
      'aria-valuenow',
      '0'
    );
  });

  test('supports simple tracking for a topic-less skill', async ({ page }) => {
    await createPlanViaUi(page, {
      title: 'Simple tracking plan',
      category: 'Frontend',
      startDate: '2026-12-27',
    });
    await openPlanFromMyLearning(page, 'Simple tracking plan');
    await addSkillViaUi(page, 'Standalone skill');

    const card = skillCard(page, 'Standalone skill');
    await expect(card.getByText('Incomplete')).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Simple tracking plan progress' })).toHaveAttribute(
      'aria-valuenow',
      '0'
    );

    await card.getByRole('checkbox', { name: 'Mark Standalone skill complete' }).check();
    await expect(card.getByText('Complete', { exact: true })).toBeVisible();
    await expect(
      card.getByRole('checkbox', { name: 'Mark Standalone skill incomplete' })
    ).toBeChecked();
    await expect(page.getByRole('progressbar', { name: 'Simple tracking plan progress' })).toHaveAttribute(
      'aria-valuenow',
      '100'
    );
  });

  test('deleting a skill’s last remaining topic keeps the skill and its prior completion state', async ({
    page,
  }) => {
    await createPlanViaUi(page, {
      title: 'Delete topic plan',
      category: 'Frontend',
      startDate: '2026-12-27',
    });
    await openPlanFromMyLearning(page, 'Delete topic plan');
    await addSkillViaUi(page, 'Only skill');
    await addTopicViaUi(page, 'Only skill', 'Only topic');
    await expandSkill(page, 'Only skill');

    // Completing the only topic completes the skill automatically.
    await page.getByRole('checkbox', { name: 'Mark Only topic complete' }).check();
    const card = skillCard(page, 'Only skill');
    await expect(card.getByText('1/1 topics')).toBeVisible();
    await expect(card.getByRole('checkbox', { name: 'Mark Only skill incomplete' })).toBeChecked();

    // Delete the topic through the confirmation dialog and check its wording.
    const row = page.locator('li').filter({ hasText: 'Only topic' });
    await row.hover();
    await row.getByRole('button', { name: 'Delete topic: Only topic' }).click();
    const confirm = page.getByRole('dialog', { name: 'Delete topic “Only topic”?' });
    await expect(confirm).toBeVisible();
    await expect(confirm.getByText(/skill’s last topic/)).toBeVisible();
    await expect(confirm.getByText(/current completion state/)).toBeVisible();
    await expect(confirm.getByText(/activity history is kept/)).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(confirm).toBeHidden();

    // The topic is gone, the skill remains and stays completed (not reset).
    await expect(page.getByText('Only topic', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Only skill', exact: true })).toBeVisible();
    await expect(card.getByText('Complete', { exact: true })).toBeVisible();
    await expect(card.getByRole('checkbox', { name: 'Mark Only skill incomplete' })).toBeChecked();
    await expect(page.getByRole('progressbar', { name: 'Delete topic plan progress' })).toHaveAttribute(
      'aria-valuenow',
      '100'
    );

    // Deleting the skill now explains what is removed and kept.
    await card.getByRole('button', { name: 'Delete skill: Only skill' }).click();
    const skillConfirm = page.getByRole('dialog', { name: 'Delete skill “Only skill”?' });
    await expect(
      skillConfirm.getByText(
        'This will permanently remove the skill. The plan and your activity history are kept.'
      )
    ).toBeVisible();
    await skillConfirm.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(skillConfirm).toBeHidden();
    await expect(page.getByRole('heading', { name: 'No skills added yet' })).toBeVisible();
  });

  test('manual plan completion persists after reload and is never automatic', async ({ page }) => {
    await createPlanViaUi(page, {
      title: 'Manual status plan',
      category: 'Frontend',
      startDate: '2026-12-27',
    });
    await openPlanFromMyLearning(page, 'Manual status plan');
    await addSkillViaUi(page, 'Finish me');
    const card = skillCard(page, 'Finish me');

    await card.getByRole('checkbox', { name: 'Mark Finish me complete' }).check();
    await expect(page.getByRole('progressbar', { name: 'Manual status plan progress' })).toHaveAttribute(
      'aria-valuenow',
      '100'
    );
    // 100% progress must not change the manual plan status.
    await expect(page.getByText('Active', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mark Completed' })).toBeVisible();

    // Use the plan edit control to mark it completed.
    await page.getByRole('button', { name: 'Edit Plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'Edit learning plan' });
    await dialog.getByLabel('Status').selectOption('completed');
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(dialog).toBeHidden();

    await expect(page.getByText('Completed', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reopen Plan' })).toBeVisible();

    await page.reload();
    await expect(page.getByText('Completed', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reopen Plan' })).toBeVisible();

    // Manual reopen persists too.
    await page.getByRole('button', { name: 'Reopen Plan' }).click();
    await expect(page.getByText('Active', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText('Active', { exact: true })).toBeVisible();
  });

  test('shows a clear message for an unknown plan id', async ({ page }) => {
    await page.goto('/learning/missing-plan');
    await expect(page.getByRole('heading', { level: 1, name: 'Learning Details' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Plan not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to My Learning' }).click();
    await expect(page).toHaveURL(/\/learning$/);
  });
});
