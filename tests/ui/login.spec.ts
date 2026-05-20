import { test, expect } from '../../fixtures';

/**
 * Login Tests — UI Test Suite
 * ────────────────────────────
 * Tests the DemoQA login page: https://demoqa.com/login
 *
 * INTERVIEW CONCEPT: Test Structure
 * Playwright uses describe blocks (test suites) and test() functions.
 *
 * test.describe() — groups related tests (like a Cucumber Feature)
 * test()          — individual test case
 * test.beforeEach() — runs before EACH test in the describe block
 * test.beforeAll()  — runs ONCE before all tests in the describe block
 *
 * NAMING CONVENTION:
 * "should <expected behaviour> when <condition>"
 * This reads like acceptance criteria — great for test reports.
 */

test.describe('Login Page', () => {

  // Run before each test in this describe block
  test.beforeEach(async ({ loginPage }) => {
    // Navigate to the login page
    await loginPage.goto();
  });

  // ── Positive Tests ────────────────────────────────────────────────────────

  test('should display all login page elements', async ({ loginPage }) => {
    /**
     * INTERVIEW TIP: This is a "smoke test" — it checks the page rendered.
     * Always have at least one smoke test per key page.
     */
    await loginPage.verifyPageIsVisible();

    // Multiple assertions in one test is fine when testing "page renders"
    // For behaviour tests, prefer one assertion per test
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.usernameInput).toBeEnabled();
    await expect(loginPage.passwordInput).toBeEnabled();
  });

  test('should successfully login with valid credentials', async ({ loginPage, page }) => {
    /**
     * DEMOQA test credentials (public test site):
     * Username: testUser  Password: Test@123
     *
     * INTERVIEW TIP: Credentials should NEVER be hardcoded in test files.
     * In a real project, use:
     *   - process.env.TEST_USERNAME (environment variables)
     *   - A secrets manager (AWS Secrets Manager, Azure Key Vault)
     *   - Playwright's .env file support
     *
     * We're hardcoding here ONLY for this demo/learning project.
     * Always call this out in interviews: "in production I'd use env vars".
     */
    await loginPage.login('testUser', 'Test@123');

    // After login, URL should change — proves navigation happened
    await expect(page).toHaveURL(/\/profile/);

    // Logout button should now be visible
    await expect(loginPage.logoutButton).toBeVisible();
  });

  // ── Negative Tests ────────────────────────────────────────────────────────

  test('should show error with invalid username', async ({ loginPage }) => {
    /**
     * INTERVIEW TIP: Negative tests are just as important as positive ones.
     * They verify that the application rejects bad input gracefully.
     * Many SDET candidates only write happy path tests — this sets you apart.
     */
    await loginPage.loginWithInvalidCredentials('wronguser', 'Test@123');

    // DemoQA shows red border on invalid fields
    await expect(loginPage.usernameInput).toHaveCSS('border-color', 'rgb(220, 53, 69)');
  });

  test('should show error with invalid password', async ({ loginPage }) => {
    await loginPage.loginWithInvalidCredentials('testUser', 'wrongpassword');
    await expect(loginPage.passwordInput).toHaveCSS('border-color', 'rgb(220, 53, 69)');
  });

  test('should show error when both fields are empty', async ({ loginPage }) => {
    await loginPage.loginButton.click();

    // Both fields should be marked as invalid
    await expect(loginPage.usernameInput).toHaveCSS('border-color', 'rgb(220, 53, 69)');
    await expect(loginPage.passwordInput).toHaveCSS('border-color', 'rgb(220, 53, 69)');
  });

  // ── Accessibility Tests ───────────────────────────────────────────────────

  test('should be navigable by keyboard', async ({ loginPage, page }) => {
    /**
     * INTERVIEW TIP: Accessibility testing is increasingly expected from SDETs.
     * Keyboard navigation tests catch issues screen reader users would face.
     * Playwright's accessibility tree (used by MCP) also powers these tests.
     */
    await page.keyboard.press('Tab');  // Focus username input
    await page.keyboard.type('testUser');

    await page.keyboard.press('Tab');  // Focus password input
    await page.keyboard.type('Test@123');

    await page.keyboard.press('Tab');  // Focus Login button
    await page.keyboard.press('Enter'); // Submit

    await expect(page).toHaveURL(/\/profile/);
  });
});


/**
 * ADVANCED PATTERN: Parameterised tests
 *
 * INTERVIEW TIP: Data-driven testing — run the same test with multiple
 * inputs without copy-pasting the test code. This maps to @DataProvider
 * in TestNG or Examples in Cucumber.
 */
test.describe('Login — data-driven invalid credentials', () => {
  const invalidCredentials = [
    { username: '',          password: '',           description: 'empty credentials' },
    { username: 'testUser',  password: '',           description: 'missing password' },
    { username: '',          password: 'Test@123',   description: 'missing username' },
    { username: 'wrong',     password: 'wrong',      description: 'both incorrect' },
  ];

  // Dynamically generate a test for each dataset
  for (const cred of invalidCredentials) {
    test(`should reject login with ${cred.description}`, async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.loginWithInvalidCredentials(cred.username, cred.password);

      // At least one field should be invalid — verify error state exists
      const usernameBorder = await loginPage.usernameInput.evaluate(
        (el) => window.getComputedStyle(el).borderColor
      );
      const passwordBorder = await loginPage.passwordInput.evaluate(
        (el) => window.getComputedStyle(el).borderColor
      );

      const hasError =
        usernameBorder === 'rgb(220, 53, 69)' ||
        passwordBorder === 'rgb(220, 53, 69)';

      expect(hasError).toBe(true);
    });
  }
});
