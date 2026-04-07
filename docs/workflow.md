# End-to-End Workflow

## Trigger: Jira Story Transitions to "Ready for QA"

The pipeline is triggered automatically when a Jira story moves to the **Ready for QA** status. No manual step is required to start test generation.

---

## Step-by-Step Flow

### Step 1 — AC Review

The pipeline reads the story's acceptance criteria and scores each one for automation feasibility.

```
Story: PROJ-42 "As a user, I want to log in with valid credentials"

AC1: Given valid credentials, user is redirected to /inventory  → score: 5/5 → AUTOMATE
AC2: Session token is stored in localStorage                    → score: 3/5 → AUTOMATE
AC3: Database audit log records the login event                  → score: 1/5 → NOTIMPLEMENTED
```

ACs scoring below threshold receive a structured `notimplemented` stub with the reason documented.

---

### Step 2 — Branch and Issue Creation

A dedicated branch is created for the story:
```
auto/test-proj-42
```

A GitHub issue is created to track the test generation task. If the branch or issue already exists (re-trigger scenario), the pipeline reuses them without creating duplicates.

---

### Step 3 — Test Generation

The generator produces test files mapped to each automatable AC:

```
frameworks/cypress/specs/
  proj-42-tc-auth-01-valid-login-redirect.cy.ts       ← AC1
  proj-42-tc-auth-02-session-token-storage.cy.ts      ← AC2

notimplemented/
  proj-42-ac-03.notimplemented.cy.ts                  ← AC3 (documented)
```

Each file includes a traceability comment block:
```ts
// Jira: PROJ-42 — User Login
// AC-1: Given valid credentials, user is redirected to /inventory
// AC-2: Session token is stored in localStorage
```

---

### Step 4 — CI Execution

The CI pipeline runs against the feature branch:

1. **Pre-flight** — validates env vars, fixture files, and logs external service status
2. **Test run** — executes all non-stub spec files headlessly
3. **Result capture** — collects pass/fail/skip counts and failure messages

---

### Step 5 — Failure Handling

If any tests fail:

1. Each failure is classified by category (e.g. `SELECTOR_ISSUE`, `ENV_MISSING`)
2. The healer applies the appropriate rule-based fix (max 3 attempts)
3. Resolved failures re-run; unresolved failures are escalated to `notimplemented`

---

### Step 6 — Jira Update

The pipeline posts a structured comment to the Jira story:

```
✅ Tests passed: 8
⚠️  Skipped (notimplemented): 1
❌ Failed: 0

Coverage: AC1, AC2 ✅  |  AC3 → notimplemented (non-UI verification)
```

If all automatable ACs pass, the story is transitioned to **Done**.

---

## Re-trigger Behaviour

If the story is transitioned to Ready for QA again (e.g. after a fix), the pipeline:
- Reuses the existing branch and GitHub issue
- Re-runs the full generation and CI flow
- Posts an updated comment to Jira

The pipeline is fully idempotent.
