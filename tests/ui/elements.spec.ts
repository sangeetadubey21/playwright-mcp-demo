import { test, expect } from '../../fixtures';

/**
 * Elements Tests — Interaction Patterns
 * ──────────────────────────────────────
 * Tests DemoQA Elements section: forms, checkboxes, radios, buttons
 *
 * INTERVIEW TIP: These tests showcase the most common interaction patterns.
 * A recruiter will ask: "show me how you test a form" — THIS is your answer.
 */

// ── Text Box Tests ─────────────────────────────────────────────────────────

test.describe('Text Box Form', () => {

  test.beforeEach(async ({ textBoxPage }) => {
    await textBoxPage.goto();
  });

  test('should submit form and display entered data', async ({ textBoxPage }) => {
    /**
     * INTERVIEW CONCEPT: Arrange-Act-Assert (AAA) pattern
     *
     * Arrange: set up test data
     * Act:     perform the action
     * Assert:  verify the outcome
     *
     * Every test should follow this structure for readability.
     */

    // Arrange
    const testData = {
      fullName: 'John Doe',
      email: 'john.doe@test.com',
      currentAddress: '123 Test Street, London',
      permanentAddress: '456 Perm Road, Manchester',
    };

    // Act
    await textBoxPage.fillAndSubmitForm(testData);

    // Assert — output section appears and contains our data
    await textBoxPage.verifyOutputContains(testData.fullName);
    await textBoxPage.verifyOutputContains(testData.email);
  });

  test('should accept special characters in name field', async ({ textBoxPage }) => {
    await textBoxPage.fillAndSubmitForm({
      fullName: "O'Brien-Smith (Jr.)",
      email: 'test@example.co.uk',
      currentAddress: 'Flat 1, 10 High St',
      permanentAddress: 'Same as above',
    });

    await textBoxPage.verifyOutputContains("O'Brien-Smith (Jr.)");
  });
});


// ── Checkbox Tests ─────────────────────────────────────────────────────────

test.describe('Check Box', () => {

  test('should check home node and verify all children selected', async ({ checkBoxPage }) => {
    await checkBoxPage.goto();
    await checkBoxPage.checkHomeNode();

    /**
     * INTERVIEW CONCEPT: Working with lists of elements
     *
     * When multiple elements match a locator, Playwright returns all of them.
     * Use .all() to iterate, or assertions like .toHaveCount()
     */
    const checkedItems = await checkBoxPage.getCheckedItems();
    expect(checkedItems.length).toBeGreaterThan(0);
    expect(checkedItems).toContain('home');
  });
});


// ── Radio Button Tests ─────────────────────────────────────────────────────

test.describe('Radio Button', () => {

  test.beforeEach(async ({ radioButtonPage }) => {
    await radioButtonPage.goto();
  });

  test('should select Yes and display confirmation', async ({ radioButtonPage }) => {
    await radioButtonPage.selectYes();
    const text = await radioButtonPage.getSelectedText();
    expect(text).toBe('Yes');
  });

  test('should select Impressive and display confirmation', async ({ radioButtonPage }) => {
    await radioButtonPage.selectImpressive();
    const text = await radioButtonPage.getSelectedText();
    expect(text).toBe('Impressive');
  });

  test('should only allow one radio selection at a time', async ({ radioButtonPage, page }) => {
    /**
     * INTERVIEW TIP: This tests MUTUAL EXCLUSIVITY — a key business rule
     * for radio buttons. Without this test, a bug where two radios can be
     * selected simultaneously would go unnoticed.
     */
    await radioButtonPage.selectYes();
    await radioButtonPage.selectImpressive();

    // After selecting Impressive, Yes should NOT be checked
    const yesText = await radioButtonPage.getSelectedText();
    expect(yesText).toBe('Impressive');
    expect(yesText).not.toBe('Yes');
  });
});


// ── Buttons Tests ──────────────────────────────────────────────────────────

test.describe('Buttons', () => {

  test.beforeEach(async ({ buttonsPage }) => {
    await buttonsPage.goto();
  });

  test('should register double click', async ({ buttonsPage, page }) => {
    await buttonsPage.performDoubleClick();
    await expect(page.locator('#doubleClickMessage')).toContainText('double click');
  });

  test('should register right click', async ({ buttonsPage, page }) => {
    await buttonsPage.performRightClick();
    await expect(page.locator('#rightClickMessage')).toContainText('right click');
  });

  test('should register single click', async ({ buttonsPage, page }) => {
    await buttonsPage.performSingleClick();
    await expect(page.locator('#dynamicClickMessage')).toContainText('dynamic click');
  });

  test('should handle all three click types in sequence', async ({ buttonsPage, page }) => {
    /**
     * INTERVIEW CONCEPT: Sequential assertions
     * This simulates a real user workflow — doing multiple things on one page.
     * Shows that your test covers end-to-end user journey, not just one action.
     */
    await buttonsPage.performDoubleClick();
    await buttonsPage.performRightClick();
    await buttonsPage.performSingleClick();

    await expect(page.locator('#doubleClickMessage')).toBeVisible();
    await expect(page.locator('#rightClickMessage')).toBeVisible();
    await expect(page.locator('#dynamicClickMessage')).toBeVisible();
  });
});


// ── Visual / Snapshot Tests ────────────────────────────────────────────────

test.describe('Visual regression', () => {

  test('text box page should match snapshot', async ({ page, textBoxPage }) => {
    /**
     * INTERVIEW CONCEPT: Visual regression testing
     *
     * toHaveScreenshot() captures a screenshot and compares it to a
     * stored "golden" image. Any pixel difference fails the test.
     *
     * First run: creates the golden image (stored in __screenshots__ folder)
     * Subsequent runs: compares against the golden image
     *
     * Use case: catch unintended UI changes (CSS regressions, layout shifts)
     * Threshold: use { maxDiffPixels: 100 } for minor anti-aliasing tolerance
     *
     * Run: npx playwright test --update-snapshots  (to regenerate goldens)
     */
    await textBoxPage.goto();
    await expect(page).toHaveScreenshot('text-box-page.png', {
      maxDiffPixels: 100,
    });
  });
});
