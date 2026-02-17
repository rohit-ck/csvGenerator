import { defineConfig, devices } from '@playwright/test';

const ENV = process.env.ENV || 'qa';

const baseURLs: Record<string, string> = {
  qa: 'https://qa.your-agentforce-url.com',
  uat: 'https://uat.your-agentforce-url.com',
  prod: 'https://prod.your-agentforce-url.com'
};

export default defineConfig({

  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 1 : undefined,

  timeout: 60 * 1000,

  expect: {
    timeout: 10 * 1000
  },

  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list']
  ],

  outputDir: 'test-results/',

  use: {
    baseURL: baseURLs[ENV],

    trace: 'retain-on-failure',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',

    actionTimeout: 15 * 1000,
    navigationTimeout: 30 * 1000,

    ignoreHTTPSErrors: true,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    }
  ],
});
