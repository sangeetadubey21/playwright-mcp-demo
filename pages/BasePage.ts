import { Page, Locator } from '@playwright/test';

/**
 * BasePage — The foundation of the Page Object Model (POM)
 * ─────────────────────────────────────────────────────────
 * INTERVIEW CONCEPT: Page Object Model (POM)
 *
 * Problem it solves:
 *   Without POM → selectors scattered everywhere → one UI change = 50 file edits
 *   With POM    → selector in ONE place → one UI change = 1 file edit
 *
 * Pattern: Each page/component gets its own class.
 *   - Properties  = locators (what elements exist on the page)
 *   - Methods     = actions  (what you can DO on the page)
 *   - Tests only call methods — tests never hardcode selectors
 *
 * BasePage holds shared behaviour: navigate, waitForLoad, takeScreenshot, etc.
 * All specific pages (LoginPage, HomePage) EXTEND BasePage.
 */
export abstract class BasePage {
  // The Playwright Page object — your browser tab
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Navigation ─────────────────────────────────────────────────────────────

  /** Navigate to a path relative to baseURL in playwright.config.ts */
  async navigate(path: string = '/'): Promise<void> {
    await this.page.goto(path);
  }

  /** Wait until the page network is idle (all requests settled) */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  // ── Utilities ──────────────────────────────────────────────────────────────

  /** Get the current page title — useful for assertions */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /** Take a screenshot and save with a descriptive name */
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `test-results/screenshots/${name}.png`,
      fullPage: true,
    });
  }

  /**
   * Wait for an element and get its text — a common pattern in assertions
   *
   * INTERVIEW TIP: Playwright's locators are lazy (they don't query the DOM
   * until you perform an action). This is different from Selenium's
   * findElement which queries immediately and can throw StaleElementException.
   */
  async getElementText(locator: Locator): Promise<string> {
    await locator.waitFor({ state: 'visible' });
    return (await locator.textContent()) ?? '';
  }

  /**
   * Scroll element into view before interacting
   * Useful for elements that are off-screen
   */
  async scrollAndClick(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
    await locator.click();
  }
}
