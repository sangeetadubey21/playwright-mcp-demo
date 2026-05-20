import { test, expect } from '@playwright/test';

/**
 * API Tests — Playwright's Built-in API Testing
 * ──────────────────────────────────────────────
 * Using: https://reqres.in — a free test REST API
 *
 * INTERVIEW CONCEPT: API Testing in Playwright
 *
 * WHY test APIs in Playwright instead of just Postman/RestAssured?
 * 1. ONE tool for both UI + API — reduces complexity
 * 2. API calls can SET UP state before a UI test (faster than navigating the UI)
 * 3. API calls can VERIFY state after a UI test (check DB via API)
 * 4. Full TypeScript support — type your responses
 * 5. Shares fixtures, reporters, and CI config with UI tests
 *
 * PATTERN: APIRequestContext
 * request.get()    → HTTP GET
 * request.post()   → HTTP POST
 * request.put()    → HTTP PUT
 * request.patch()  → HTTP PATCH
 * request.delete() → HTTP DELETE
 * request.fetch()  → raw fetch (full control)
 */

// ── GET Requests ───────────────────────────────────────────────────────────

test.describe('ReqRes API — Users', () => {

  test('GET /users should return paginated list of users', async ({ request }) => {
    /**
     * `request` is a built-in Playwright fixture — no import needed.
     * It's automatically configured with the baseURL from the 'api' project
     * in playwright.config.ts.
     */
    const response = await request.get('/api/users?page=1');

    // Status code assertion
    expect(response.status()).toBe(200);

    // Parse JSON body
    const body = await response.json();

    // Structural assertions — verify the shape of the response
    expect(body).toHaveProperty('data');
    expect(body).toHaveProperty('total');
    expect(body).toHaveProperty('page', 1);

    // Array assertions
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);

    // Validate individual user schema
    const firstUser = body.data[0];
    expect(firstUser).toHaveProperty('id');
    expect(firstUser).toHaveProperty('email');
    expect(firstUser).toHaveProperty('first_name');
    expect(firstUser).toHaveProperty('last_name');
    expect(firstUser.email).toContain('@');
  });

  test('GET /users/:id should return single user', async ({ request }) => {
    const response = await request.get('/api/users/2');

    expect(response.status()).toBe(200);

    const body = await response.json();

    // Deep property assertion
    expect(body.data.id).toBe(2);
    expect(body.data.email).toBe('janet.weaver@reqres.in');
    expect(body.data.first_name).toBe('Janet');
  });

  test('GET /users/:id should return 404 for non-existent user', async ({ request }) => {
    /**
     * INTERVIEW TIP: Always test 404 / not-found scenarios.
     * Many APIs forget to handle missing resources properly.
     * This is critical for API contract testing.
     */
    const response = await request.get('/api/users/9999');
    expect(response.status()).toBe(404);
  });
});


// ── POST Requests ──────────────────────────────────────────────────────────

test.describe('ReqRes API — Create User', () => {

  test('POST /users should create a new user and return 201', async ({ request }) => {
    /**
     * INTERVIEW TIP: POST tests verify:
     * 1. Correct status code (201 Created, not 200 OK)
     * 2. Response body contains the created resource
     * 3. A unique ID was generated (server-side)
     * 4. Timestamps are present
     */
    const newUser = {
      name: 'Jane SDET',
      job: 'QA Automation Engineer',
    };

    const response = await request.post('/api/users', {
      data: newUser,                        // auto-serialised to JSON
      headers: { 'Content-Type': 'application/json' },
    });

    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body.name).toBe(newUser.name);
    expect(body.job).toBe(newUser.job);
    expect(body.id).toBeTruthy();           // server generated an ID
    expect(body.createdAt).toBeTruthy();    // server set a timestamp
  });

  test('POST /register should register successfully with valid data', async ({ request }) => {
    const response = await request.post('/api/register', {
      data: {
        email: 'eve.holt@reqres.in',       // a pre-seeded valid email
        password: 'pistol',
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.token).toBeTruthy();
  });

  test('POST /register should fail with missing password', async ({ request }) => {
    const response = await request.post('/api/register', {
      data: { email: 'sydney@fife' },       // no password
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Missing password');
  });
});


// ── PUT / PATCH / DELETE ───────────────────────────────────────────────────

test.describe('ReqRes API — Update and Delete', () => {

  test('PUT /users/:id should update a user (full replace)', async ({ request }) => {
    const response = await request.put('/api/users/2', {
      data: { name: 'Janet Updated', job: 'SDET Lead' },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.name).toBe('Janet Updated');
    expect(body.updatedAt).toBeTruthy();
  });

  test('PATCH /users/:id should partially update a user', async ({ request }) => {
    /**
     * INTERVIEW TIP: Know the difference:
     * PUT   = replace the entire resource
     * PATCH = update specific fields only
     * DELETE = remove the resource
     *
     * APIs should return 200 for PUT/PATCH, 204 (No Content) for DELETE.
     */
    const response = await request.patch('/api/users/2', {
      data: { job: 'Principal SDET' },     // only updating job
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.job).toBe('Principal SDET');
  });

  test('DELETE /users/:id should return 204', async ({ request }) => {
    const response = await request.delete('/api/users/2');
    expect(response.status()).toBe(204);
  });
});


// ── Headers & Auth ─────────────────────────────────────────────────────────

test.describe('ReqRes API — Headers and Auth', () => {

  test('should send custom headers with request', async ({ request }) => {
    /**
     * INTERVIEW TIP: Real APIs require:
     * - Authorization headers (Bearer tokens)
     * - API keys (X-API-Key header)
     * - Custom correlation IDs (X-Request-ID)
     *
     * Playwright handles all of these natively.
     * In a real project, set global headers in playwright.config.ts
     * under use: { extraHTTPHeaders: {...} }
     */
    const response = await request.get('/api/users', {
      headers: {
        'Accept': 'application/json',
        'X-Correlation-ID': 'test-12345',   // custom header
        // 'Authorization': `Bearer ${process.env.API_TOKEN}`,
      },
    });

    expect(response.status()).toBe(200);

    // Verify response headers
    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('should measure API response time for performance baseline', async ({ request }) => {
    /**
     * INTERVIEW TIP: Performance assertions are a differentiator.
     * Show that you think beyond functional testing.
     * A login API should respond in < 2 seconds under normal load.
     */
    const startTime = Date.now();
    const response = await request.get('/api/users');
    const duration = Date.now() - startTime;

    expect(response.status()).toBe(200);
    expect(duration).toBeLessThan(3000);  // response under 3 seconds

    console.log(`API response time: ${duration}ms`);
  });
});
