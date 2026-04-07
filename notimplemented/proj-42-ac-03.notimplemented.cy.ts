// @ts-nocheck — demo file, not a runnable project; Cypress types not installed
/**
 * NOT IMPLEMENTED — PROJ-42 AC-3
 *
 * @notimplemented
 * @jira        PROJ-42
 * @ac          3
 * @acText      "Database audit log records the login event"
 * @category    FRAMEWORK_LIMITATION
 * @autoFixable false
 * @required    ["Audit log API endpoint or database query access"]
 *
 * Reason: This AC requires verifying a record in the database audit log.
 * There is no UI element or API response that exposes this information
 * in the current application. It cannot be validated through browser
 * automation.
 *
 * Missing pieces:
 *   - A GET /audit-log API endpoint that returns recent login events, OR
 *   - A UI component on the admin dashboard that displays audit records
 *
 * Action Required:
 *   1. Resolve one of the missing pieces above.
 *   2. Move this file to: frameworks/cypress/specs/
 *   3. Remove the .notimplemented segment from the filename.
 *   4. Replace it.skip() with a real implementation.
 *
 * These cases require manual validation due to framework limitations.
 * They are documented here rather than silently excluded from coverage.
 */

describe('PROJ-42 — Not Implemented AC-3', () => {
  // @ts-expect-error notimplemented metadata for pipeline tooling
  const __meta__ = {
    jira:        'PROJ-42',
    ac:          3,
    category:    'FRAMEWORK_LIMITATION' as const,
    autoFixable: false,
    required:    ['Audit log API endpoint or database query access'],
    reason:      'AC requires verifying a database record — not observable via UI or API',
  };
  void __meta__;

  it.skip('should record login event in audit log', () => {
    // TODO: implement once audit log is observable via UI or API
    // See file header for details
  });
});
