import { defineConfig, devices } from '@playwright/test';

// Playwright config for SkillTrack end-to-end tests.
// The capture script (e2e/capture.mjs) is run separately with `npm run capture`.
export default defineConfig({
  testDir: './e2e',
  testIgnore: [
    '**/capture.mjs',
    '**/review-capture.mjs',
    '**/capture-phase2.mjs',
    '**/review-capture-phase2.mjs',
    '**/capture-phase3.mjs',
    '**/review-capture-phase3.mjs',
    '**/capture-phase4.mjs',
    '**/review-capture-phase4.mjs',
    '**/capture-phase5.mjs',
    '**/review-capture-phase5.mjs',
    '**/routes.mjs',
    '**/helpers.mjs',
    '**/phase2-helpers.mjs',
    '**/phase3-helpers.mjs',
    '**/phase4-helpers.mjs',
  ],
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 120000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
