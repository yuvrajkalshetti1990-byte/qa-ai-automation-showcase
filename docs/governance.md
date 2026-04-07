# Governance Model

## Why Governance Matters in AI-Generated Testing

AI-generated tests introduce a specific risk: tests that appear to pass but do not actually validate the acceptance criterion. Without governance, the pipeline produces noise — high test counts with low signal.

This system enforces governance at three layers:

1. **AC traceability** — every test is linked to a specific AC
2. **Unautomatable AC documentation** — gaps are recorded, not hidden
3. **Failure classification** — failures are categorised before any action is taken

---

## Layer 1 — AC Traceability

Every generated test file must include a traceability header:

```ts
// Jira: PROJ-42 — User Login
// AC-1: Given valid credentials, user is redirected to /inventory
// AC-2: Session token is stored in localStorage after login
```

And every individual test must reference the AC it covers:

```ts
// AC-1: Given valid credentials, user is redirected to /inventory
test('should redirect to /inventory on valid login', async ({ page }) => {
  ...
});
```

This ensures:
- A test failure can be immediately traced back to a specific AC
- Reviewers know what business requirement each test covers
- Coverage gaps are visible — missing AC references are flagged

---

## Layer 2 — Unautomatable AC Documentation (notimplemented)

When an AC cannot be automated, a structured stub is created:

```ts
/**
 * NOT IMPLEMENTED — PROJ-42 AC-3
 *
 * @notimplemented
 * @jira        PROJ-42
 * @ac          3
 * @acText      "Database audit log records the login event"
 * @category    FRAMEWORK_LIMITATION
 * @autoFixable false
 * @required    ["Database query access or audit log API endpoint"]
 *
 * Reason: AC requires verifying a database record — not observable via UI or
 * any available API endpoint. Requires a backend integration test instead.
 *
 * Action Required:
 *   1. Expose a /audit-log API endpoint, OR
 *   2. Implement this as a backend integration test outside this framework.
 */
describe('PROJ-42 — Not Implemented AC-3', () => {
  it.skip('should record login event in audit log', () => {
    // TODO: implement once audit log is observable
  });
});
```

This pattern signals:
- **Honesty** — the gap is documented, not hidden
- **Completeness** — AC coverage is 100% visible (automated + documented gaps)
- **Actionability** — the stub specifies exactly what is needed to resolve it

An `it.skip()` with no documentation is a red flag. A structured stub with category and reason is a governance artifact.

---

## Layer 3 — Failure Classification

Before any automated fix is attempted, every CI failure is classified into one of nine categories:

| Category | Description | Auto-fixable |
|----------|-------------|-------------|
| `ENV_MISSING` | Required environment variable not set | Yes |
| `DATA_MISSING` | Fixture file not found | Yes |
| `SELECTOR_ISSUE` | Element not found or matched multiple elements | Sometimes |
| `NETWORK_FAILURE` | External URL returned non-2xx or timed out | Yes |
| `ASSERTION_FAILURE` | Assertion on wrong value (e.g. wrong CSS class) | Yes |
| `IFRAME_ISSUE` | Incorrect iframe interaction pattern | Yes |
| `API_KEY_MISSING` | Third-party API rejected request (auth error) | Yes |
| `FRAMEWORK_LIMITATION` | Test cannot be expressed in this framework | No |
| `UNKNOWN` | Unclassified — escalated for human review | No |

**Why this matters:** Without classification, the healer applies generic fixes — rewriting tests that have data problems, retrying selectors that have assertion problems. Classification ensures the right fix is applied to the right problem.

---

## Escalation Path

Not all failures should be auto-fixed. The system has a clear escalation path:

```
Failure occurs
      │
      ▼
Classify (FailureCategory)
      │
      ├── auto-fixable? → apply fix → re-run (max 3 attempts)
      │         │
      │         ├── passes → ✅ resolved
      │         └── fails after 3 → ↓ escalate
      │
      └── not auto-fixable → create notimplemented stub → human review
```

Human review is a feature, not a failure. The system surfaces the right problems for human judgment rather than attempting to resolve everything automatically.
