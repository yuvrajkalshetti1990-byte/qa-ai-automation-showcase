// Jira: PROJ-42 — Positive Login Path
// AC-1: Given valid credentials, user is redirected to /inventory
// AC-2: Given successful login, no error message is displayed

describe('PROJ-42 | Positive Login Path', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  // AC-1: Given valid credentials, user is redirected to /inventory
  it('should redirect to /inventory on valid login', () => {
    cy.log('STEP: Entering valid credentials');

    // Env vars are guarded — never passed directly to .type()
    const username = (Cypress.env('username') as string | undefined) ?? 'standard_user';
    const password = (Cypress.env('password') as string | undefined) ?? 'secret_sauce';

    cy.get('[data-test="username"]').type(username);
    cy.get('[data-test="password"]').type(password);
    cy.get('[data-test="login-button"]').click();

    cy.url().then((url) => cy.log('NAV: ' + url));
    cy.url().should('include', '/inventory');
  });

  // AC-2: Given successful login, no error message is displayed
  it('should not display an error message on valid login', () => {
    cy.log('STEP: Submitting valid credentials');

    cy.get('[data-test="username"]').type('standard_user');
    cy.get('[data-test="password"]').type('secret_sauce');
    cy.get('[data-test="login-button"]').click();

    cy.log('ASSERT: Error element should not be visible');
    cy.get('[data-test="error"]').should('not.exist');
  });
});
