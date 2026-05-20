# Playwright MCP — SDET Demo Project

> **End-to-end test automation framework using Playwright + Model Context Protocol (MCP)**
> Demonstrates UI testing, API testing, Page Object Model, custom fixtures, and AI-powered test generation via MCP.

[![Playwright Tests](https://github.com/YOUR_USERNAME/playwright-mcp-demo/actions/workflows/playwright.yml/badge.svg)](https://github.com/YOUR_USERNAME/playwright-mcp-demo/actions)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org)
[![Playwright](https://img.shields.io/badge/Playwright-1.44+-blueviolet)](https://playwright.dev)

---

## What This Project Covers

| Feature | Description |
|---|---|
| **UI Testing** | Form interaction, click types, checkbox, radio, navigation |
| **API Testing** | REST API tests (GET, POST, PUT, PATCH, DELETE) |
| **Page Object Model** | BasePage + page-specific classes for maintainability |
| **Custom Fixtures** | Playwright fixture pattern for shared page objects |
| **MCP Integration** | Playwright MCP config for AI-assisted test generation |
| **Cross-browser** | Chromium, Firefox, WebKit + mobile emulation |
| **CI/CD** | GitHub Actions pipeline with parallel browser matrix |
| **Visual Testing** | Screenshot comparison with `toHaveScreenshot()` |
| **Data-driven Tests** | Parameterised test loops |
| **Reporting** | HTML report + JSON output + trace viewer |

---

## Project Structure

```
playwright-mcp-demo/
│
├── pages/                    # Page Object Model classes
│   ├── BasePage.ts           # Abstract base — shared navigation & utilities
│   ├── LoginPage.ts          # Login page locators + actions
│   └── ElementsPage.ts       # TextBox, CheckBox, RadioButton, Buttons pages
│
├── tests/
│   ├── ui/
│   │   ├── login.spec.ts     # Login tests (positive, negative, keyboard)
│   │   └── elements.spec.ts  # Form, checkbox, radio, button interaction tests
│   └── api/
│       └── users.spec.ts     # REST API tests against ReqRes.in
│
├── fixtures/
│   └── index.ts              # Custom Playwright fixtures (POM injection)
│
├── .github/
│   └── workflows/
│       └── playwright.yml    # GitHub Actions CI pipeline
│
├── mcp.config.json           # Playwright MCP server configuration
├── playwright.config.ts      # Playwright configuration (browsers, reporters, etc.)
├── tsconfig.json             # TypeScript configuration
└── package.json              # Scripts and dependencies
```

---

## Prerequisites

- Node.js 18+ (recommended: 20 LTS)
- npm 9+
- Git

---

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/playwright-mcp-demo.git
cd playwright-mcp-demo

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install --with-deps

# 4. Run all tests
npm test

# 5. View the HTML report
npm run report
```

---

## Running Specific Tests

```bash
# Run only UI tests (Chromium + Firefox)
npm run test:ui

# Run only API tests
npm run test:api

# Run in headed mode (see the browser)
npm run test:headed

# Run in debug mode (step through each action)
npm run test:debug

# Run a specific spec file
npx playwright test tests/ui/login.spec.ts

# Run a specific test by name
npx playwright test --grep "should successfully login"

# Run against a specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run mobile tests
npm run test:mobile
```

---

## Playwright MCP — AI-Assisted Test Generation

### What is MCP?

**Model Context Protocol (MCP)** is a standard that lets AI assistants (Claude, GitHub Copilot, etc.) control a live browser session. Instead of generating tests from screenshots or guesswork, the AI inspects the real DOM via an **accessibility tree** — making generated tests accurate and resilient.

```
You (natural language) → AI (Claude / Copilot) → MCP Server → Playwright Browser → Your App
```

### Setting Up MCP with Claude Desktop

1. Open Claude Desktop
2. Go to **Settings → Developer → Edit Config**
3. Add this to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--headless"]
    }
  }
}
```

4. Restart Claude Desktop
5. Ask Claude: *"Navigate to https://demoqa.com/login and generate a Playwright test for the login form"*

### Setting Up MCP with VS Code (GitHub Copilot)

```bash
# One-line setup
code --add-mcp '{"name":"playwright","command":"npx","args":["@playwright/mcp@latest"]}'
```

### How MCP Works (Accessibility Tree, Not Screenshots)

```
Traditional AI approach:         MCP approach:
  Screenshot → pixel analysis      Accessibility tree → structured data
  "There's a button at 450,200"    "button[role=button][name='Login']"
  Fragile (layout-dependent)       Resilient (semantic)
  Can't read DOM structure         Full DOM access
```

---

## Key Concepts (Interview Ready)

### 1. Page Object Model (POM)

```typescript
// Without POM — fragile, scattered
await page.fill('#user-name', 'testUser');
await page.fill('#password', 'Test@123');
await page.click('#login');

// With POM — readable, maintainable
await loginPage.login('testUser', 'Test@123');
```

### 2. Locator Priority (What Interviewers Ask)

```typescript
// Best → Worst
page.getByRole('button', { name: 'Login' })   // ✅ Accessibility-based
page.getByLabel('Username')                     // ✅ Form-specific
page.getByText('Submit')                        // ✅ Visible text
page.getByTestId('login-btn')                   // ✅ With test hooks
page.locator('#login-button')                   // ⚠️  Acceptable (stable ID)
page.locator('.btn.btn-primary.mt-4')           // ❌ Fragile CSS classes
page.locator('//button[@class="login"]')        // ❌ XPath — last resort
```

### 3. Auto-Waiting (Playwright's Killer Feature)

```typescript
// Playwright automatically waits for elements to be:
// - attached to DOM
// - visible
// - stable (not animating)
// - enabled
// - editable (for inputs)

await loginPage.loginButton.click();  // No manual wait needed
// vs Selenium:
// WebDriverWait(driver, 10).until(EC.element_to_be_clickable((By.ID, "login")))
```

### 4. Custom Fixtures

```typescript
// Define once:
export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

// Use in any test file:
test('login works', async ({ loginPage }) => {
  await loginPage.login('user', 'pass');
});
```

### 5. API + UI in the Same Test

```typescript
// Real-world pattern: use API to SET STATE, UI to VERIFY
test('user sees personalised dashboard', async ({ page, request }) => {
  // Create user via API (fast)
  const createRes = await request.post('/api/users', { data: { name: 'Jane' } });
  const { id } = await createRes.json();

  // Verify via UI
  await page.goto(`/users/${id}`);
  await expect(page.getByText('Jane')).toBeVisible();
});
```

---

## MCP vs Playwright Test vs Playwright Agents

| | Playwright Test | Playwright MCP | Playwright Agents (v1.56+) |
|---|---|---|---|
| **What** | Traditional test framework | AI browser control protocol | Built-in AI test agents |
| **Use** | Write and run `.spec.ts` files | AI generates/inspects tests | AI plans + executes test scenarios |
| **AI Required** | No | Yes (Claude, Copilot) | Yes (built-in) |
| **Best For** | Stable test suite | Test generation, exploration | Complex multi-step flows |
| **Stability** | Production-ready | Mature | Newer (evaluate carefully) |

---

## Test Reports

After running tests, open the HTML report:

```bash
npm run report
```

This opens a browser with:
- Pass/fail breakdown by test
- Screenshots for failed tests
- Playwright traces (network, DOM, console)
- Video playback for failures

---

## CI/CD Pipeline

The GitHub Actions workflow runs:
- On every push to `main` / `develop`
- On every pull request
- Manually via `workflow_dispatch`

Tests run in **parallel** across Chromium and Firefox, with:
- 2 retries on failure (handles flakiness)
- HTML reports uploaded as artifacts
- Screenshots/traces uploaded on failure

---

## Technologies Used

- [Playwright](https://playwright.dev) — Test framework
- [TypeScript](https://www.typescriptlang.org) — Type-safe tests
- [DemoQA](https://demoqa.com) — UI test target
- [ReqRes.in](https://reqres.in) — API test target
- [Playwright MCP](https://playwright.dev/docs/getting-started-mcp) — AI browser protocol
- [GitHub Actions](https://github.com/features/actions) — CI/CD

---

## Author

Built as an SDET portfolio project demonstrating Playwright + MCP expertise.

> **Interview Note:** This project demonstrates professional patterns: POM architecture, custom fixtures, API+UI integration, CI/CD pipeline, and Playwright MCP for AI-assisted automation — not just basic `page.click()` usage.
