# Playwright + MCP — Interview Cheat Sheet
> Top 25 questions you WILL be asked. Answers written for a 10-year QA professional.

---

## Section 1: Playwright Fundamentals

---

### Q1. What is Playwright and how is it different from Selenium?

**Answer:**
Playwright is Microsoft's end-to-end testing framework (2020+) that automates Chromium, Firefox, and WebKit from a single API.

| | Playwright | Selenium |
|---|---|---|
| Architecture | Direct browser protocol (CDP) | WebDriver protocol (slower) |
| Auto-wait | Built-in for ALL actions | Manual waits (FluentWait etc.) |
| Parallel | Native, per-test isolation | Complex setup (Grid, Docker) |
| Cross-browser | Yes + WebKit (Safari engine) | Yes but no WebKit |
| Flakiness | Very low | High without careful waits |
| API Testing | Built-in | Requires separate tool |
| Mobile | Emulation built-in | Requires Appium/Sauce |
| Language | JS/TS, Python, Java, C# | All major languages |

**Key differentiator to say in interview:** *"The biggest shift is auto-waiting — Playwright waits for elements to be actionable before interacting. No more explicit `Thread.sleep` or `WebDriverWait` boilerplate."*

---

### Q2. What is auto-waiting in Playwright?

**Answer:**
Before every action (click, fill, check, etc.), Playwright automatically waits for the element to be:
1. **Attached** to the DOM
2. **Visible** (not hidden)
3. **Stable** (not animating/moving)
4. **Enabled** (not disabled)
5. **Editable** (for fill/type — not read-only)
6. **Receives pointer events** (not obscured by another element)

This eliminates the #1 cause of flaky tests: timing issues. Actionability checks run with a configurable timeout (default 30s).

---

### Q3. Explain Playwright Locators and their priority order.

**Answer:**
Locators are lazy queries — they describe HOW to find an element, not the element itself. They don't query the DOM until you perform an action.

Priority order (most to least resilient):
1. `getByRole('button', { name: 'Submit' })` — semantic, accessibility-based
2. `getByLabel('Email')` — form inputs via label text
3. `getByText('Login')` — visible text
4. `getByTestId('submit-btn')` — via `data-testid` attribute
5. `locator('#submit')` — CSS with stable ID
6. `locator('.btn.primary')` — CSS classes (fragile)
7. `locator('//button[1]')` — XPath (last resort)

*"I always use getByRole first because it aligns with how screen readers navigate — if the test can find the element, an accessible user can too."*

---

### Q4. What is the Page Object Model and why do you use it?

**Answer:**
POM is a design pattern where each page/component has its own class:
- **Properties** = locators (what's on the page)
- **Methods** = user actions (what you can do)

**Why:** When a selector changes (e.g., button ID renamed), you fix it in ONE class, not across 50 test files.

```typescript
// Without POM — selector in every test
await page.locator('#login-btn').click();  // repeated everywhere

// With POM — logic encapsulated
await loginPage.clickLogin();  // fix the selector in 1 place
```

*"With 10 years in QA, I've seen projects collapse under selector maintenance. POM is non-negotiable in any serious automation project."*

---

### Q5. What are Fixtures in Playwright?

**Answer:**
Fixtures are dependency injection for tests. They set up prerequisites (like page objects, test data, auth state) before a test, and tear them down after.

**Why use fixtures over beforeEach?**
- Defined once, used across all test files
- Only instantiated if the test actually uses them (lazy)
- Scope control: `test` scope (per test) or `worker` scope (shared)
- Composable: fixtures can depend on other fixtures

```typescript
export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));  // setup
    // teardown goes here after yield
  },
});

// Any test file can now use it:
test('login works', async ({ loginPage }) => { ... });
```

---

### Q6. How do you run tests in parallel in Playwright?

**Answer:**
Playwright parallelises at two levels:
1. **Multiple workers** — each worker runs tests in its own browser process
2. **Across browsers** — projects in playwright.config.ts run in parallel

```typescript
// playwright.config.ts
fullyParallel: true,  // tests within a file run in parallel too
workers: 4,           // 4 concurrent browser instances
```

**Test isolation:** Each test gets a fresh `BrowserContext` — equivalent to an incognito tab. No shared cookies, storage, or state between tests.

*"In CI I set workers: 2 to avoid overloading the runner. Locally I let Playwright decide (50% of CPU cores)."*

---

### Q7. How do you handle waits in Playwright?

**Answer:**
In order of preference:
1. **Auto-waiting** — just call the action, Playwright waits automatically
2. **`waitFor({ state })`** — explicit wait for a specific element state: `'visible'`, `'hidden'`, `'attached'`, `'detached'`
3. **`waitForResponse()`** — wait for a specific network response
4. **`waitForURL()`** — wait for navigation to a URL
5. **`waitForLoadState()`** — wait for network idle, DOM loaded, etc.
6. **`page.waitForTimeout(500)`** — fixed delay (avoid, use only for animations)

*"Never use fixed timeouts in production tests. They either make tests slow (too long) or flaky (too short). Always wait for a meaningful condition."*

---

### Q8. How do you do API testing in Playwright?

**Answer:**
Playwright has a built-in `request` fixture that makes HTTP calls without a browser:

```typescript
test('GET /users returns 200', async ({ request }) => {
  const response = await request.get('/api/users');
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.data).toHaveLength(6);
});
```

**Real-world use cases:**
1. **Test setup** — create test data via API (faster than UI navigation)
2. **Test teardown** — clean up via API after UI test
3. **Contract testing** — verify API responses match the expected schema
4. **Performance** — measure API response time

---

### Q9. What is a Playwright Trace and when do you use it?

**Answer:**
A trace is a full recording of a test run: DOM snapshots, network requests, console logs, screenshots, and action timelines.

```typescript
// playwright.config.ts
use: { trace: 'on-first-retry' }  // only on failure retry

// View trace:
// npx playwright show-trace test-results/trace.zip
```

*"In CI, I always enable trace on first retry. When a test fails, I download the trace artifact and replay it locally — I can see exactly which action failed, what the DOM looked like, and what network request was in-flight. It's like a black box recorder for tests."*

---

### Q10. How does Playwright handle authentication?

**Answer:**
Three strategies, most to least expensive:
1. **`storageState`** — log in once, save browser state (cookies, localStorage) to a file, reuse across all tests. **Best approach.**
2. **API login** — call the auth endpoint directly, set cookies programmatically. Faster than UI login.
3. **UI login in `beforeEach`** — log in through the UI before every test. Simple but slow.

```typescript
// Global setup — runs once
const page = await browser.newPage();
await page.goto('/login');
await page.fill('#user', 'admin');
await page.fill('#pass', 'secret');
await page.click('#login');
await page.context().storageState({ path: 'auth.json' });

// playwright.config.ts — use for all tests
use: { storageState: 'auth.json' }
```

---

## Section 2: Playwright MCP

---

### Q11. What is MCP (Model Context Protocol)?

**Answer:**
MCP is an open standard (introduced by Anthropic, adopted by Microsoft/others) that defines how AI assistants communicate with external tools and data sources. It's like a USB standard — any AI that speaks MCP can connect to any MCP server.

**Playwright MCP specifically** = an MCP server that gives an AI (Claude, Copilot) live control of a Playwright browser session.

```
User says: "Test the login form"
   ↓
AI (Claude) calls MCP tools: browser_navigate, browser_click, browser_type
   ↓
MCP Server runs Playwright in a real browser
   ↓
Browser returns accessibility tree snapshot
   ↓
AI reads the tree and generates/runs tests
```

---

### Q12. How is Playwright MCP different from Playwright Test?

**Answer:**

| Playwright Test | Playwright MCP |
|---|---|
| You write `.spec.ts` files | AI writes/runs tests for you |
| Code is explicit and versioned | Dynamic, conversation-driven |
| Runs in CI/CD | Primarily for test authoring + exploration |
| Deterministic | LLM non-determinism |
| No AI required | Requires AI model (Claude, Copilot) |

*"They're complementary. I use MCP to generate a first draft of tests against a new feature — it saves 60-70% of initial authoring time. Then I review, refactor into POM patterns, and commit to the repo. The CI runs Playwright Test, not MCP."*

---

### Q13. Why does Playwright MCP use the accessibility tree instead of screenshots?

**Answer:**
The accessibility tree is a structured representation of the page that browsers expose for screen readers. It contains element roles, names, states, and hierarchies.

**Why it's better for AI test generation:**
- **Precise selectors** — AI generates `getByRole('button', { name: 'Login' })` not `click(450, 230)`
- **No visual model needed** — cheaper, faster, no image tokens
- **Semantic meaning** — AI understands WHAT elements are, not just WHERE they are
- **Resilient output** — tests won't break if the button moves 5 pixels

*"This is why MCP tests are more resilient than AI tools that work from screenshots — the accessibility tree gives the AI the same structural view that Playwright test locators use."*

---

### Q14. What are Playwright Test Agents? (v1.56+)

**Answer:**
Three built-in AI agents bundled with Playwright since v1.56:
- **Planner** — takes a user story, breaks it into test scenarios
- **Generator** — turns scenarios into Playwright test code
- **Healer** — when a test fails due to a selector change, auto-repairs the locator

These differ from MCP in that they're embedded in Playwright itself, not dependent on an external MCP connection.

*"For interview purposes: know they exist, know the three roles. Mention that for production test suites, you still validate AI-generated tests before committing — AI can hallucinate selectors."*

---

### Q15. What are the limitations of Playwright MCP?

**Answer:**
Honest assessment (this impresses interviewers):
1. **Token cost** — each MCP action sends the accessibility tree (200-400 tokens). Long sessions get expensive.
2. **Context staleness** — if the page changes and the AI doesn't re-read the tree, it generates wrong locators.
3. **Non-determinism** — same prompt can produce different tests across runs.
4. **Not for CI** — MCP is for authoring. CI should run `playwright test`.
5. **LLM hallucinations** — AI may generate selectors that look right but don't exist. Always review output.

---

## Section 3: Architecture & Advanced

---

### Q16. How do you structure a large Playwright project?

**Answer:**
```
├── pages/          # POM — one file per page/component
├── tests/
│   ├── ui/         # browser tests grouped by feature
│   ├── api/        # API-only tests
│   └── e2e/        # full user journey tests
├── fixtures/       # shared setup (custom test, page objects)
├── utils/          # helpers (test data generators, API clients)
├── data/           # test data (JSON fixtures, seed data)
├── auth/           # storageState files (not committed to git)
└── playwright.config.ts
```

*"For 50+ test files, I add an additional abstraction: Components (reusable POM pieces like a NavBar or Modal that appear on multiple pages)."*

---

### Q17. How do you avoid flaky tests?

**Answer:**
1. **Use auto-waiting** — don't override with fixed timeouts
2. **Assert before acting** — use `expect(locator).toBeVisible()` before complex sequences
3. **Use stable locators** — getByRole, getByTestId — not dynamic CSS
4. **Isolate tests** — no shared state, fresh context per test
5. **Use `waitForResponse`** — after form submissions, wait for the API response
6. **Set retries: 2 in CI** — surface genuinely flaky tests vs environment noise
7. **Trace failures** — investigate every retry to find root cause

---

### Q18. Explain Playwright's browser contexts.

**Answer:**
A `BrowserContext` is like an incognito profile — it has its own cookies, localStorage, sessionStorage, and history, completely isolated from other contexts.

```
Browser
  ├── Context A (User 1 logged in)  ← no shared state
  └── Context B (User 2 logged in)  ← no shared state
```

**Use case — multi-user testing:** Open two contexts in one test to simulate Buyer and Seller interacting in real time.

*"This is one of Playwright's biggest advantages over Selenium — native multi-context support without running multiple WebDriver instances."*

---

### Q19. How do you integrate Playwright with CI/CD?

**Answer:**
GitHub Actions example:
```yaml
- name: Install browsers
  run: npx playwright install --with-deps chromium

- name: Run tests
  run: npx playwright test --project=chromium

- name: Upload report
  uses: actions/upload-artifact@v4
  if: always()
  with:
    name: playwright-report
    path: playwright-report/
```

Key practices:
- `--with-deps` installs OS-level browser dependencies
- `if: always()` uploads the report even on failure
- Run browsers in matrix strategy for parallelism
- Use `retries: 2` for CI stability
- Store credentials in GitHub Secrets, never in code

---

### Q20. How do you test file uploads and downloads?

**Answer:**
```typescript
// File UPLOAD
await page.setInputFiles('input[type="file"]', 'path/to/file.pdf');

// File DOWNLOAD — listen for download event before clicking
const downloadPromise = page.waitForEvent('download');
await page.click('#download-btn');
const download = await downloadPromise;
await download.saveAs('./downloads/file.pdf');
expect(download.suggestedFilename()).toBe('report.pdf');
```

---

### Q21. What is `expect` soft assertions and when do you use them?

**Answer:**
Normal assertions fail the test immediately on first failure. Soft assertions continue the test and collect ALL failures, then report them together.

```typescript
// All three assertions run even if one fails
await expect.soft(page.locator('#name')).toBeVisible();
await expect.soft(page.locator('#email')).toHaveValue('test@example.com');
await expect.soft(page.locator('#phone')).toBeEnabled();

// Test fails at the end with ALL failures listed
```

*"I use soft assertions when checking a whole page's state — like validating all fields on a profile page. You want to see ALL issues at once, not fix them one-by-one between test runs."*

---

### Q22. How do you handle dynamic elements / shadow DOM?

**Answer:**
```typescript
// Shadow DOM — Playwright handles this automatically with CSS
page.locator('my-component >> input');

// Dynamic IDs — use data attributes instead
page.getByTestId('submit');  // data-testid="submit"

// Text that changes — use partial match
page.getByText('Welcome', { exact: false });

// Elements that appear after async operations — use waitFor
const element = page.locator('.dynamic-result');
await element.waitFor({ state: 'visible', timeout: 10000 });
```

---

### Q23. Playwright vs Cypress — when would you choose each?

**Answer:**

| | Playwright | Cypress |
|---|---|---|
| Multi-browser | ✅ Chromium, Firefox, WebKit | ⚠️ Chromium + limited Firefox |
| Multi-tab | ✅ Native | ❌ Single-tab |
| API testing | ✅ Built-in | ✅ cy.request() |
| Speed | Faster | Slightly slower |
| Debugging | Trace viewer + DevTools | Time-travel debugging |
| Learning curve | Moderate | Easier |
| Cross-domain iframes | ✅ | ❌ Same-origin only |
| TypeScript | First-class | Via config |

*"I choose Playwright for enterprise projects needing multi-browser/cross-platform/multi-tab coverage. Cypress is excellent for frontend teams wanting quick setup and great DX for Chrome-only products."*

---

### Q24. How do you mock network requests in Playwright?

**Answer:**
```typescript
// Mock an API response to control test data
await page.route('/api/users', async route => {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([{ id: 1, name: 'Mock User' }]),
  });
});

// Abort specific requests (e.g., analytics/tracking)
await page.route('**/*analytics*', route => route.abort());

// Intercept and modify a real response
await page.route('/api/config', async route => {
  const response = await route.fetch();
  const json = await response.json();
  json.featureFlag = true;  // inject a feature flag
  await route.fulfill({ json });
});
```

*"Network mocking is critical for testing error states — you can't rely on the server returning a 500 on demand. Route mocking lets you test every error path reliably."*

---

### Q25. How would you architect MCP into an existing test suite?

**Answer (architecture question — senior-level):**

1. **Don't replace — augment.** Keep the existing `.spec.ts` files and CI pipeline.
2. **Use MCP for new feature onboarding.** When a new page is built, run MCP to explore it and generate an initial test draft.
3. **Review before committing.** Never commit AI-generated tests without human review. Check locators match your POM patterns.
4. **Separate MCP scripts** from production tests. A `scripts/mcp-explore.ts` for exploration, `tests/` for production.
5. **Address context staleness.** In complex MCP sessions, periodically re-read the page state to avoid stale accessibility trees.
6. **Monitor token cost.** Long MCP sessions can consume 100K+ tokens. Set session budgets.

*"The mature pattern in 2026: MCP for test authoring speed, Playwright Test for CI execution, Test Agents for self-healing selector maintenance."*

---

## Quick Reference: Commands You'll Run Daily

```bash
# Run all tests
npx playwright test

# Run with UI mode (interactive test runner)
npx playwright test --ui

# Debug a specific test interactively
npx playwright test login.spec.ts --debug

# Generate tests with Codegen (record your actions)
npx playwright codegen https://demoqa.com

# Show last test report
npx playwright show-report

# View a trace file
npx playwright show-trace test-results/trace.zip

# Update visual snapshots
npx playwright test --update-snapshots

# Run with specific worker count
npx playwright test --workers=4
```
