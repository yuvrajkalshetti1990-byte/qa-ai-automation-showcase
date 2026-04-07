# AI Approach

## Agents, Not Automation

This system uses AI agents — not scripts. The distinction is important:

- A **script** executes a predefined sequence of steps
- An **agent** reasons about a problem, uses tools, and produces structured output

Three agents are used in sequence, each with a specific responsibility and strict output contract.

---

## The Three Agents

### 1. AC Reviewer (Planning Agent)

**Purpose:** Evaluate whether each acceptance criterion can be reliably automated.

The reviewer reads the Jira story and applies structured evaluation criteria — not freeform judgment. An AC is marked AUTOMATE only if it meets all of:

- The outcome is observable in the UI or via an API response
- The selector or element is likely stable (not dynamic text, not position-based)
- The test result is deterministic (same input always produces same output)
- No external uncontrolled dependency (e.g. a live database record, a specific email)

ACs that fail any criterion receive a reasoned classification rather than a binary skip.

**Why this matters:** Without this gate, generators produce tests for untestable ACs — tests that will either always pass (false positive) or randomly fail (flaky).

---

### 2. Test Generator (Generation Agent)

**Purpose:** Produce correctly structured, traceable, resilient test code from the AC map.

The generator operates within strict rules that cannot be overridden:

**Traceability rule:** Every test file must open with a comment block identifying the Jira story and listing each AC covered. Every `test()` or `it()` must have an inline AC reference comment.

**Selector rule:** Selectors follow a strict priority hierarchy. Accessible role-based selectors are always preferred. Broad attribute selectors without a parent scope are forbidden.

**Resilience rules:** Common failure patterns from real CI runs are prevented by construction:
- Env vars are never passed directly to type actions
- External URL navigation uses failOnStatusCode-safe wrappers
- API requests to third-party services include required authentication
- Iframe interactions use a dedicated safe wrapper, not direct DOM access

**Unimplementable ACs:** If an AC cannot be coded (non-UI verification, ambiguous selector, etc.), the generator produces a structured `notimplemented` stub — not a silently passing empty test.

---

### 3. Test Healer (Healing Agent)

**Purpose:** Repair failing tests using rule-based diagnosis, not guesswork.

The healer does **not** attempt to rewrite a test creatively. It follows a defined fix matrix:

1. Classify the failure by category (one of 9 defined types)
2. Look up the recommended fix for that category
3. Apply the specific fix pattern
4. Verify the fix passes before committing

**Loop prevention:** The healer attempts a maximum of 3 fixes per test. If the test is still failing, it is moved to `notimplemented` with the failure category and reason recorded. This prevents infinite healing loops and ensures unresolvable issues surface for human review.

---

## What AI Does Not Do

- AI does not decide whether a test passes or fails CI — the runner does
- AI does not modify tests without a classified reason — every change is traceable
- AI does not run indefinitely — all agents have hard caps and escalation paths
- AI does not handle secrets — credentials and API keys are managed by the CI environment

---

## The Control Model

```
Human defines:     Jira story + acceptance criteria
AI produces:       Test stubs + fix proposals
System enforces:   Selector rules, traceability, attempt caps, env safety
CI validates:      Deterministic pass/fail with classified failure output
Human reviews:     notimplemented stubs + unresolved escalations
```

The AI layer accelerates the generation and healing steps. The validation and governance layer ensures correctness. Human review handles the edge cases that require judgment.
