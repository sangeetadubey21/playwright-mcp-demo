import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration File
 * ─────────────────────────────
 * This is the brain of your test suite.
 * INTERVIEW TIP: Be ready to explain EVERY option here.
 *
 * Docs: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({

  // Directory where your test files live
  testDir: './tests',

  // Run all tests in parallel (Playwright's killer feature vs Selenium/Cypress)
  // Each worker gets its own browser context — no shared state
  fullyParallel: true,

  // Fail the build if you accidentally left test.only() in a file
  forbidOnly: !!process.env.CI,

  // Retry failed tests twice in CI — handles flakiness without hiding real bugs
  retries: process.env.CI ? 2 : 0,

  // Number of parallel workers. 'undefined' = 50% of CPU cores (smart default)
  workers: process.env.CI ? 2 : undefined,

  // Reporters — what output you see after a run
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }], // Beautiful HTML report
    ['list'],   // Console output — shows pass/fail in real time
    ['json', { outputFile: 'test-results/results.json' }],          // Machine-readable
  ],

  // Global settings applied to ALL tests (can be overridden per-test)
  use: {
    // Base URL so tests can use relative paths: page.goto('/login')
    baseURL: 'https://demoqa.com',

    // Capture a trace on first retry — invaluable for debugging failures in CI
    // Open trace: npx playwright show-trace trace.zip
    trace: 'on-first-retry',

    // Screenshot on failure — auto-saved to test-results/
    screenshot: 'only-on-failure',

    // Video on retry — see exactly what happened before the failure
    video: 'retain-on-failure',

    // How long Playwright waits for each action (click, fill, etc.)
    actionTimeout: 10_000,

    // How long to wait for navigation after an action
    navigationTimeout: 30_000,
  },

  // Test against multiple browsers — the real cross-browser story Selenium used to own
  projects: [
    // ─── Desktop browsers ────────────────────────────────────────────────────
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
    },

    // ─── Mobile emulation (built-in, no real device needed) ──────────────────
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 14'] },
    },

    // ─── API tests (no browser needed — faster) ───────────────────────────────
    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      use: {
        baseURL: 'https://reqres.in',
      },
    },
  ],

  // Global setup and teardown — runs once before/after the entire suite
  // globalSetup: './fixtures/global-setup.ts',
  // globalTeardown: './fixtures/global-teardown.ts',

  // Where Playwright stores test artifacts (screenshots, videos, traces)
  outputDir: 'test-results/',
});
