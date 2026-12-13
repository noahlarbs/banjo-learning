import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4329/banjo-learning/';

// Tests the built site, so base path bugs show up here and not on GitHub Pages.
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: url,
    trace: 'retain-on-failure',
    // Some sandboxes stop Chromium from starting helper processes. CI runs it the normal way.
    launchOptions: { args: process.env.BROWSER_SINGLE_PROCESS ? ['--single-process'] : [] },
  },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  // --ignore-lock keeps Astro in the foreground. Without it, Astro goes to the background for AI agents.
  webServer: {
    command: 'npm run preview -- --port 4329 --ignore-lock',
    url,
    reuseExistingServer: !process.env.CI,
  },
});
