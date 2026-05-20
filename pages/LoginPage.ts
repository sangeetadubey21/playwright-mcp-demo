import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * LoginPage — Page Object for the DemoQA login page
 * ──────────────────────────────────────────────────
 * URL: https://demoqa.com/login
 *
 * LOCATOR STRATEGY (INTERVIEW CRITICAL):
 * Playwright recommends this priority order for resilient tests:
 *
 * 1. getByRole()    — Accessibility-based. Most resilient. Mirrors what users see.
 * 2. getByLabel()   — For form fields. Uses <label> text.
 * 3. getByText()    — Visible text on buttons/links.
 * 4. getByTestId()  — data-testid attributes. Best for apps with proper test hooks.
 * 5. locator('css') — CSS selectors. Fragile but sometimes necessary.
 *
 * NEVER use XPath unless you have no other choice.
 * NEVER use dynamic CSS classes (e.g. .btn-123abc from CSS-in-JS tools).
 */
export class LoginPage extends BasePage {
  // ── Locators (the "what's on this page" section) ─────────────────────────

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly logoutButton: Locator;
  readonly usernameErrorMessage: Locator;
  readonly passwordErrorMessage: Locator;
  readonly pageHeading: Locator;

  constructor(page: Page) {
    super(page);

    // INTERVIEW TIP: getByPlaceholder is useful for inputs without visible labels
    this.usernameInput = page.getByPlaceholder('UserName');
    this.passwordInput = page.getByPlaceholder('Password');

    // getByRole + name is the gold standard — role = button type, name = button text
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.logoutButton = page.getByRole('button', { name: 'Log Out' });

    // CSS selectors — acceptable when getByRole/Text won't work
    this.usernameErrorMessage = page.locator('#name');
    this.passwordErrorMessage = page.locator('#password');

    this.pageHeading = page.getByRole('heading', { name: 'Login' });
  }

  // ── Actions (the "what you can do here" section) ──────────────────────────

  /**
   * Navigate directly to the login page
   */
  async goto(): Promise<void> {
    await this.navigate('/login');
  }

  /**
   * Perform a full login flow
   * @param username - DemoQA test username
   * @param password - DemoQA test password
   *
   * INTERVIEW TIP: Methods encapsulate multi-step flows so tests stay readable.
   * A test should read like plain English, not like automation code.
   */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /**
   * Attempt login and expect failure — used for negative test cases
   */
  async loginWithInvalidCredentials(username: string, password: string): Promise<void> {
    await this.login(username, password);
    // Wait for the error to appear before the calling test makes assertions
    await this.page.waitForTimeout(500);
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }

  /**
   * Verify the login page is visible
   * Putting assertions IN the page object is a team decision.
   * Some teams prefer assertions in tests only (cleaner separation).
   * This approach keeps common checks reusable.
   */
  async verifyPageIsVisible(): Promise<void> {
    await expect(this.pageHeading).toBeVisible();
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
  }
}
