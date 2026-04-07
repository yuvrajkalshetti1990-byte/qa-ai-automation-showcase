# Validation and Resilience

## The Problem with Unstable Test Environments

Most test suites fail for environmental reasons before they even exercise the application:

- Missing environment variables crash test setup
- Missing fixture files cause data-dependent tests to throw
- External services return unexpected status codes in CI
- Hardcoded credentials fail when the environment changes

This system addresses these at the framework layer — not by catching errors after they occur, but by preventing them before the first test runs.

---

## Pre-Flight Validation

Before any spec file executes, the CI pipeline runs a pre-flight check:

```
1. Validate required environment variables
   → If missing: inject safe default (documented)
   → Log each key: OK (set) or WARN (using default)

2. Validate required fixture files
   → If missing: auto-create with documented default content
   → Log each fixture: OK (exists) or CREATED (auto-generated)

3. Log external base URLs
   → Warning if unreachable (does not fail the run)
   → Ensures CI logs show connectivity state at test time
```

Pre-flight runs as a separate CI step before the test runner — failures here are infrastructure issues, not test failures.

---

## Environment Variable Safety

Environment variables are never passed directly to test actions. This pattern crashes silently when the variable is missing:

```ts
// Dangerous — crashes if SAUCE_USERNAME is not set
await page.fill('[name="username"]', process.env.SAUCE_USERNAME!);
```

Every env var reference uses a null-safe guard with a documented fallback:

```ts
// Safe — documented default, never crashes
const username = process.env.SAUCE_USERNAME ?? 'standard_user';
await page.fill('[name="username"]', username);
```

The fallback values are documented in the example config (`config/example.env`).

---

## External URL Resilience

External URLs in CI may return unexpected status codes (redirects, CDN errors, certificate issues). The framework uses a resilience wrapper for all external navigation:

```ts
// Standard visit — throws on non-2xx (unstable in CI)
cy.visit('https://external-app.com/page');

// Resilient visit — logs status, does not throw
cy.safeVisit('https://external-app.com/page');
// Internally: { failOnStatusCode: false } + URL logged after landing
```

This separates navigation failures from assertion failures — making the failure category clear in CI output.

---

## Third-Party API Authentication

Third-party APIs commonly require authentication headers that are absent in naive `cy.request()` calls:

```ts
// Fails if API requires authentication header
cy.request('GET', 'https://api.example.com/users');

// Correct — injects API key from environment automatically
cy.apiRequest({ method: 'GET', url: 'https://api.example.com/users' });
// Internally adds: { 'x-api-key': Cypress.env('API_KEY') ?? 'demo-key' }
```

The key is sourced from environment, with a documented demo key as fallback.

---

## Iframe Interaction Safety

The standard pattern for iframe interaction in Cypress fails on contenteditable elements:

```ts
// Fails — cy.clear() is not supported on contenteditable body
cy.get('iframe').its('0.contentDocument.body').clear();
```

The framework provides a safe wrapper:

```ts
// Safe — uses proper iframe context with contenteditable support
cy.withinIframe('iframe[title="Editor"]', ($body) => {
  cy.wrap($body).type('{selectall}{del}Hello World');
});
```

---

## Healer Loop Prevention

The test healer enforces a hard cap of 3 fix attempts per failing test:

```
Attempt 1 → classify → apply fix → re-run
Attempt 2 → re-classify → apply fix → re-run  (if still failing)
Attempt 3 → re-classify → apply fix → re-run  (final attempt)

If still failing after attempt 3:
  → Create notimplemented stub with failure category + reason
  → Post escalation notice to Jira issue
  → Do NOT attempt further fixes
```

Without this cap, a healer applying the wrong fix can run indefinitely — consuming CI minutes and producing incorrect test code.

---

## CI Timeout and Retry Strategy

Tests are configured with:

- `defaultCommandTimeout: 8000ms` — allows for animated/delayed elements
- `pageLoadTimeout: 30000ms` — accommodates slow CI runners
- `retries: { runMode: 1, openMode: 0 }` — one retry in CI, zero locally

The retry is a safety net for transient network issues — not a substitute for stable selectors. Flaky tests are classified separately from infrastructure failures.
