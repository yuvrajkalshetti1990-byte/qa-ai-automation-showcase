// Simplified custom commands — demonstration version.
// Production commands include additional resilience patterns:
// null-safety guards, automatic API key injection, and iframe utilities.

// Safe navigation wrapper — handles non-2xx responses gracefully in CI
Cypress.Commands.add('safeVisit', (url: string, options?: Partial<Cypress.VisitOptions>) => {
  cy.log('NAV: Visiting ' + url);
  cy.visit(url, { failOnStatusCode: false, ...options });
  cy.url().then((landed) => cy.log('NAV: Landed at ' + landed));
});

// Login command — reads credentials from environment with documented fallbacks
Cypress.Commands.add('login', (username?: string, password?: string) => {
  const user = username ?? (Cypress.env('username') as string | undefined) ?? 'standard_user';
  const pass = password ?? (Cypress.env('password') as string | undefined) ?? 'secret_sauce';

  cy.log('STEP: Logging in as ' + user);
  cy.get('[data-test="username"]').clear().type(user);
  cy.get('[data-test="password"]').clear().type(pass);
  cy.get('[data-test="login-button"]').click();
});

declare global {
  namespace Cypress {
    interface Chainable {
      safeVisit(url: string, options?: Partial<VisitOptions>): Chainable<void>;
      login(username?: string, password?: string): Chainable<void>;
    }
  }
}
