import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { TextBoxPage, CheckBoxPage, RadioButtonPage, ButtonsPage } from '../pages/ElementsPage';

/**
 * Custom Fixtures — The Playwright Way to Share State
 * ────────────────────────────────────────────────────
 *
 * INTERVIEW CONCEPT: Fixtures
 *
 * What is a fixture?
 *   In Playwright, a fixture is any piece of "setup" that a test needs.
 *   The classic example is a Page Object — the test needs it set up before
 *   the test runs, and cleaned up after.
 *
 * Why use custom fixtures instead of beforeEach()?
 *   1. Reusability  — define once, use in any test file
 *   2. Composition  — fixtures can depend on other fixtures
 *   3. Lazy init    — a fixture only runs if the test actually uses it
 *   4. Scope        — 'test' scope (default) = fresh per test
 *                      'worker' scope = shared across tests in one worker
 *
 * How it works:
 *   - You extend the base `test` with your custom fixtures
 *   - Playwright injects them as parameters into your test functions
 *   - Cleanup code after `yield` runs automatically after each test
 *
 * INTERVIEW TIP: This is the professional pattern. Junior engineers use
 * beforeEach with new LoginPage(page). Senior engineers use fixtures.
 * Show this in your GitHub project and explain why.
 */

// Define the shape of your custom fixtures (TypeScript type safety)
type CustomFixtures = {
  loginPage: LoginPage;
  textBoxPage: TextBoxPage;
  checkBoxPage: CheckBoxPage;
  radioButtonPage: RadioButtonPage;
  buttonsPage: ButtonsPage;
};

// Extend the base test with your custom fixtures
export const test = base.extend<CustomFixtures>({

  // Each fixture receives { page } from Playwright's built-in fixtures
  // The `use` callback makes the fixture available to the test
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);   // ← test runs here (between setup and teardown)
    // Add teardown here if needed (e.g., await loginPage.logout())
  },

  textBoxPage: async ({ page }, use) => {
    const textBoxPage = new TextBoxPage(page);
    await use(textBoxPage);
  },

  checkBoxPage: async ({ page }, use) => {
    const checkBoxPage = new CheckBoxPage(page);
    await use(checkBoxPage);
  },

  radioButtonPage: async ({ page }, use) => {
    const radioButtonPage = new RadioButtonPage(page);
    await use(radioButtonPage);
  },

  buttonsPage: async ({ page }, use) => {
    const buttonsPage = new ButtonsPage(page);
    await use(buttonsPage);
  },
});

// Re-export expect so tests only need ONE import: { test, expect }
export { expect } from '@playwright/test';
