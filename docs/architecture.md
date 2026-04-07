# System Architecture

## Overview

The system is a three-tier AI-assisted QA pipeline that bridges Jira story management and CI test execution. Each tier has a defined responsibility and communicates through structured handoffs — not freeform AI output.

```
Tier 1: Planning      →   Tier 2: Generation   →   Tier 3: Execution & Healing
(AC Reviewer)             (Test Generator)          (CI + Test Healer)
```

---

## Tier 1 — Planning (AC Reviewer)

**Input:** Jira story key + acceptance criteria text  
**Output:** Feasibility score (0–5) per AC + verdict (AUTOMATE / SKIP / NOTIMPLEMENTED)

The reviewer evaluates each AC against a set of automation criteria:

- Is it UI-verifiable?
- Are selectors likely to be stable?
- Does it depend on environment state?
- Is it deterministic (same input = same output)?

ACs that score below threshold are routed to `notimplemented` stubs rather than being silently skipped.

---

## Tier 2 — Generation (Test Generator)

**Input:** AC map from Tier 1 + Jira story details  
**Output:** `.spec.ts` (Playwright) or `.cy.ts` (Cypress) test files

The generator operates under strict rules:

- Every test file must include a traceability comment block linking back to the Jira story and AC number
- Selectors follow a priority hierarchy (accessible roles > labels > text > attributes)
- Environment variables are never passed directly to type actions — null-safety is enforced
- External URL navigation uses resilience wrappers, not bare `cy.visit()`
- API requests to third-party services inject required authentication headers automatically

ACs that cannot be implemented produce structured stubs — see `notimplemented/`.

---

## Tier 3 — Execution and Healing (CI + Test Healer)

**Input:** Generated test files on a feature branch  
**Output:** Pass/fail results + structured failure analysis posted to Jira

### CI pre-flight

Before any test runs, the pipeline validates:
- Required environment variables are present (defaults applied if missing)
- Required fixture files exist (auto-created if missing)
- External service reachability is logged (warning, not failure)

### Failure classification

Every failure is classified before a heal is attempted:

```
Raw error message
      │
      ▼
classifyFailure()
      │
      ▼
FailureCategory (one of 9 defined categories)
      │
      ▼
Fix recommendation from validated fix matrix
      │
      ▼
Healer applies fix (max 3 attempts)
      │
      ├── resolved → test passes → Jira updated
      └── unresolved → escalated → human review required
```

### Loop prevention

The healer enforces a hard cap of 3 fix attempts per test. If a test is still failing after 3 attempts, it is moved to `notimplemented` with the failure category and reason recorded.

---

## State Management

Pipeline state is tracked across workflow steps to prevent re-processing:

- Issue key and framework (Cypress or Playwright) are detected from Jira labels
- Branch existence is checked before creation (idempotent)
- GitHub issue existence is checked before creation (no duplicates)
- Jira status transitions are guarded by current status checks

---

## Framework Detection

The pipeline automatically detects which test framework to use:

- Jira label `cypress` → routes to Cypress generator and CI
- Jira label `playwright` → routes to Playwright generator and CI
- No label → defaults to Playwright

This allows the same pipeline entry point to serve both frameworks.
