import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * ElementsPage — Page Object for DemoQA Elements section
 * ───────────────────────────────────────────────────────
 * URL: https://demoqa.com/elements
 *
 * Covers: Text Box, Check Box, Radio Button, Web Tables, Buttons
 *
 * INTERVIEW TIP: This page demonstrates the most common interaction patterns.
 * Be ready to explain EACH locator type and WHY you chose it.
 */
export class TextBoxPage extends BasePage {
  // ── Locators ──────────────────────────────────────────────────────────────
  readonly fullNameInput: Locator;
  readonly emailInput: Locator;
  readonly currentAddressInput: Locator;
  readonly permanentAddressInput: Locator;
  readonly submitButton: Locator;

  // Output section — appears after form submission
  readonly outputName: Locator;
  readonly outputEmail: Locator;
  readonly outputCurrentAddress: Locator;
  readonly outputPermanentAddress: Locator;

  constructor(page: Page) {
    super(page);

    // getByLabel — links to form inputs via <label> text (most resilient for forms)
    this.fullNameInput = page.getByPlaceholder('Full Name');
    this.emailInput = page.getByPlaceholder('name@example.com');
    this.currentAddressInput = page.getByPlaceholder('Current Address');
    this.permanentAddressInput = page.locator('#permanentAddress');
    this.submitButton = page.getByRole('button', { name: 'Submit' });

    // CSS ID selectors — stable if the dev has used semantic IDs
    this.outputName = page.locator('#name');
    this.outputEmail = page.locator('#email');
    this.outputCurrentAddress = page.locator('#currentAddress');
    this.outputPermanentAddress = page.locator('#permanentAddress');
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.navigate('/text-box');
  }

  /**
   * Fill and submit the text box form
   *
   * INTERVIEW TIP: .fill() clears existing content then types.
   * .type() simulates keystroke-by-keystroke (slower, use for autocomplete fields).
   * .clear() then .fill() if you need the explicit 3-step version.
   */
  async fillAndSubmitForm(data: {
    fullName: string;
    email: string;
    currentAddress: string;
    permanentAddress: string;
  }): Promise<void> {
    await this.fullNameInput.fill(data.fullName);
    await this.emailInput.fill(data.email);
    await this.currentAddressInput.fill(data.currentAddress);
    await this.permanentAddressInput.fill(data.permanentAddress);
    await this.submitButton.click();
  }

  /** Verify the output section shows submitted data */
  async verifyOutputContains(text: string): Promise<void> {
    const output = this.page.locator('#output');
    await expect(output).toContainText(text);
  }
}


/**
 * CheckBoxPage — handles tree-style checkbox component
 * Demonstrates: checking elements, verifying state
 */
export class CheckBoxPage extends BasePage {
  readonly homeCheckbox: Locator;
  readonly expandAllButton: Locator;
  readonly resultOutput: Locator;

  constructor(page: Page) {
    super(page);

    // getByRole with exact name — checkbox with accessible label
    this.homeCheckbox = page.getByRole('checkbox', { name: 'Toggle' }).first();
    this.expandAllButton = page.getByTitle('Expand all');
    this.resultOutput = page.locator('.check-box-tree-wrapper span.text-success');
  }

  async goto(): Promise<void> {
    await this.navigate('/checkbox');
  }

  /** Expand all tree nodes then check the home checkbox */
  async checkHomeNode(): Promise<void> {
    await this.expandAllButton.click();
    // Wait for the tree to fully expand
    await this.page.waitForTimeout(300);
    await this.homeCheckbox.check();
  }

  async getCheckedItems(): Promise<string[]> {
    await this.resultOutput.first().waitFor({ state: 'visible' });
    return await this.resultOutput.allTextContents();
  }
}


/**
 * RadioButtonPage — demonstrates radio button interactions
 *
 * INTERVIEW TIP: Playwright has .check() for checkboxes/radios
 * and isChecked() to assert state. Don't just use .click()
 * on radio buttons — .check() is semantic and waits properly.
 */
export class RadioButtonPage extends BasePage {
  readonly yesRadio: Locator;
  readonly impressiveRadio: Locator;
  readonly noRadio: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);

    // getByRole for radio buttons — semantic and screen-reader aligned
    this.yesRadio = page.getByRole('radio', { name: 'Yes' });
    this.impressiveRadio = page.getByRole('radio', { name: 'Impressive' });
    this.noRadio = page.getByRole('radio', { name: 'No' });
    this.successMessage = page.locator('.mt-3 span.text-success');
  }

  async goto(): Promise<void> {
    await this.navigate('/radio-button');
  }

  async selectYes(): Promise<void> {
    // NOTE: DemoQA wraps radios in <label> — must click the label, not the input
    await this.page.getByText('Yes', { exact: true }).click();
  }

  async selectImpressive(): Promise<void> {
    await this.page.getByText('Impressive', { exact: true }).click();
  }

  async getSelectedText(): Promise<string> {
    await this.successMessage.waitFor({ state: 'visible' });
    return (await this.successMessage.textContent()) ?? '';
  }
}


/**
 * ButtonsPage — demonstrates click interactions
 *
 * INTERVIEW TIP: Playwright has specialised click methods:
 *   .click()       — normal single click
 *   .dblclick()    — double click
 *   .click({ button: 'right' }) — right click (context menu)
 *   .click({ modifiers: ['Shift'] }) — shift+click
 *
 * These directly map to real user interactions — no JS hacks.
 */
export class ButtonsPage extends BasePage {
  readonly dynamicClickButton: Locator;
  readonly rightClickButton: Locator;
  readonly doubleClickButton: Locator;
  readonly dynamicClickMessage: Locator;
  readonly rightClickMessage: Locator;
  readonly doubleClickMessage: Locator;

  constructor(page: Page) {
    super(page);

    // getByRole + name is precise when multiple buttons exist on the same page
    this.dynamicClickButton = page.getByRole('button', { name: 'Click Me' });
    this.rightClickButton = page.getByRole('button', { name: 'Right Click Me' });
    this.doubleClickButton = page.getByRole('button', { name: 'Double Click Me' });

    this.dynamicClickMessage = page.locator('#dynamicClickMessage');
    this.rightClickMessage = page.locator('#rightClickMessage');
    this.doubleClickMessage = page.locator('#doubleClickMessage');
  }

  async goto(): Promise<void> {
    await this.navigate('/buttons');
  }

  async performDoubleClick(): Promise<void> {
    await this.doubleClickButton.dblclick();
  }

  async performRightClick(): Promise<void> {
    await this.rightClickButton.click({ button: 'right' });
  }

  async performSingleClick(): Promise<void> {
    // The last "Click Me" button on the page
    await this.dynamicClickButton.last().click();
  }
}
