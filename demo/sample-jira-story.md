# Sample Jira Story — Input to the Pipeline

> This is a representative example of the type of story the pipeline processes.
> The real story used in development can be found at the Jira project (internal).

---

## Story

**Key:** PROJ-42  
**Title:** Positive Login Path  
**Type:** Story  
**Labels:** `cypress`  
**Status:** Ready for QA ← *this transition triggers the pipeline*

---

## Description

As a returning user, I want to log in with my registered credentials so that I can access my personalised dashboard.

---

## Acceptance Criteria

**AC1:** Given a registered user enters valid credentials and clicks Login, they are redirected to `/inventory`.

**AC2:** Given a successful login, no error message is displayed on the page.

**AC3:** Given a `problem_user` account with valid credentials, they are also redirected to `/inventory` (different product images, same auth flow).

**AC4:** Given the page loads fresh, the login button is visible and enabled before any interaction.

**AC5:** Given a logged-in session exists, navigating directly to `/inventory` does not redirect back to the login page (session is maintained).

---

## AC Review Output (from Planning Agent)

| AC | Score | Verdict | Reason |
|----|-------|---------|--------|
| AC1 | 5/5 | AUTOMATE | UI-verifiable URL redirect, stable selectors |
| AC2 | 5/5 | AUTOMATE | DOM assertion on error element visibility |
| AC3 | 5/5 | AUTOMATE | Same flow, different fixture data |
| AC4 | 4/5 | AUTOMATE | Static element visibility — straightforward |
| AC5 | 4/5 | AUTOMATE | Session state via `cy.session()` or localStorage check |

**Overall verdict:** AUTOMATE (all 5 ACs)  
**Framework:** Cypress (detected from label)

---

## Pipeline Output

Generated test files:
```
cypress/specs/
  proj-42-tc-auth-01-valid-credentials-redirect.cy.ts   ← AC1
  proj-42-tc-auth-02-no-error-on-valid-login.cy.ts      ← AC2
  proj-42-tc-auth-03-problem-user-login.cy.ts           ← AC3
  proj-42-tc-auth-04-login-button-visible.cy.ts         ← AC4
  proj-42-tc-auth-05-session-caching.cy.ts              ← AC5
```

See `sample-generated-tests/cypress/` for representative examples.

---

## Jira Comment Posted After CI

```
✅ Test run complete for PROJ-42

Passed:  5 / 5
Failed:  0
Skipped: 0

Coverage:
  AC1 ✅  AC2 ✅  AC3 ✅  AC4 ✅  AC5 ✅

Story transitioned → Done
```
