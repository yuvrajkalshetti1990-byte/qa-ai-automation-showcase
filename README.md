# AI-Assisted QA Automation System

> Designed a controlled AI-assisted QA system where agents plan, generate, and heal test cases — with deterministic validation gates, AC traceability, and structured failure governance preventing false positives in CI.

---

## The Problem

Modern software teams write Jira stories and acceptance criteria (ACs), then manually translate them into test cases. This process is:

- **Slow** — test authoring lags behind development
- **Inconsistent** — AC coverage depends on the engineer writing the test
- **Fragile** — tests break silently; triage is manual and reactive

---

## The System

This project demonstrates a **controlled AI-assisted QA pipeline** that:

1. Reads a Jira story when it transitions to *Ready for QA*
2. Reviews acceptance criteria for automation feasibility
3. Generates structured test stubs mapped to each AC
4. Runs tests in CI with pre-flight validation
5. Classifies failures by category before any heal attempt
6. Posts structured results back to Jira

The AI is not trusted blindly. Every generated output passes through deterministic validation gates before reaching CI.

---

## Architecture

```
Jira Story (Ready for QA)
        │
        ▼
┌─────────────────────┐
│   AC Reviewer        │  Scores each AC for automation feasibility (0–5)
│   (Planning Agent)   │  Flags vague, non-UI, or environment-dependent ACs
└─────────┬───────────┘
          │  verdict: AUTOMATE / SKIP / NOTIMPLEMENTED
          ▼
┌─────────────────────┐
│   Test Generator     │  Produces structured .spec.ts / .cy.ts files
│   (Generation Agent) │  Enforces: AC traceability, selector rules, env safety
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│   CI Pipeline        │  Pre-flight validation → run → classify results
│   (Cypress / PW)     │  Failure categories prevent blind retries
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│   Test Healer        │  Applies rule-based fixes from a validated fix matrix
│   (Healing Agent)    │  3-attempt cap — escalates unresolved failures
└─────────┬───────────┘
          │
          ▼
     Jira updated
  (status + test results)
```

---

## Key Design Decisions

### AI is a controlled collaborator, not an autonomous engine

- Agents operate within strict guard rails
- Generated tests must satisfy traceability and selector rules before hitting CI
- The healer never modifies a test more than 3 times — loop prevention is enforced

### Failure governance before healing

Before any fix is attempted, failures are classified:

| Category | Example |
|----------|---------|
| `ENV_MISSING` | `cy.type(undefined)` — env var not set |
| `SELECTOR_ISSUE` | Element not found in DOM |
| `NETWORK_FAILURE` | External URL returned non-2xx |
| `API_KEY_MISSING` | Third-party API rejected request |
| `ASSERTION_FAILURE` | Wrong CSS class name |
| `IFRAME_ISSUE` | Direct iframe DOM access pattern |
| `DATA_MISSING` | Fixture file not found |
| `FRAMEWORK_LIMITATION` | Non-UI verification required |
| `UNKNOWN` | Unclassified — escalated for human review |

Classification happens before any automated fix — preventing the healer from applying wrong solutions.

### Unautomatable ACs are documented, not silently skipped

When an AC cannot be automated, a structured `notimplemented` stub is created with:
- Failure category
- Reason it cannot be automated
- What is needed to resolve it

This maintains full AC coverage visibility without false pass rates.

---

## Frameworks

| Framework | Use case |
|-----------|---------|
| **Cypress** | SCRUM learning assignments, SauceDemo flows, API testing |
| **Playwright** | E2E checkout flows, cross-browser, MCP-based generation |

Both frameworks share:
- Page Object Model (POM) structure
- Custom command layer with built-in resilience
- Pre-flight env validation before test execution
- Structured failure reporting to Jira

---

## Repository Structure

```
qa-ai-automation-showcase/
├── docs/                    # System design and governance thinking
│   ├── architecture.md
│   ├── workflow.md
│   ├── ai-approach.md
│   ├── governance.md        # AC traceability + failure classification
│   └── validation.md        # Pre-flight, resilience, loop prevention
├── demo/                    # Sample input → output demonstration
│   ├── sample-jira-story.md
│   └── sample-generated-tests/
│       ├── playwright/
│       └── cypress/
├── frameworks/              # Sanitised framework examples
│   ├── playwright/
│   └── cypress/
├── notimplemented/          # Governance pattern example
├── ci/                      # Simplified pipeline structure
├── scripts/                 # Simulated orchestration (conceptual)
└── config/                  # Example environment config (no secrets)
```

> **Note:** The orchestration engine, agent prompts, healer fix matrix, and CI rules logic are internal. This repository demonstrates the architecture, patterns, and governance approach.

---

## Tech Stack

- **Test runners:** Cypress 15+, Playwright 1.59+
- **Language:** TypeScript
- **CI:** GitHub Actions
- **AI layer:** VS Code Copilot agents (custom, internal)
- **Issue tracking:** Jira (Atlassian Cloud)
- **Reporting:** Mochawesome HTML, Jira comment updates

---

## What This Is Not

This is not a plug-and-play test framework. It is a demonstration of **system design thinking** applied to QA engineering:

- How to integrate AI into a controlled testing workflow
- How to enforce AC traceability at the generation layer
- How to classify and govern failures before automated healing
- How to prevent false positives reaching production pipelines

---

## Author

Yuvraj Kalshetti — QA Engineer / Automation Architect
