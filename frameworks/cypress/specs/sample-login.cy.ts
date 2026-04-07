// Jira: PROJ-42 — Positive Login Path
// AC-1: Given valid credentials, user is redirected to /inventory
// AC-2: Given successful login, no error message is displayed

import { LoginPage } from '../pages/LoginPage';

const loginPage = new LoginPage();

describe('PROJ-42 | Positive Login Path', () => {
  beforeEach(() => {
    loginPage.visit();
  });

  // AC-1: Given valid credentials, user is redirected to /inventory
  it('should redirect to /inventory on valid login', () => {
    cy.log('STEP: Entering valid credentials');

    // Env vars guarded — never passed directly to .type()
    const username = (Cypress.env('username') as string | undefined) ?? 'standard_user';
    const password = (Cypress.env('password') as string | undefined) ?? 'secret_sauce';

    loginPage.login(username, password);

    cy.url().then((url) => cy.log('NAV: ' + url));
    cy.url().should('include', '/inventory');
  });

  // AC-2: Given successful login, no error message is displayed
  it('should not display an error message on valid login', () => {
    cy.log('STEP: Logging in with valid credentials');
    loginPage.login('standard_user', 'secret_sauce');

    cy.log('ASSERT: Error element should not exist');
    loginPage.getErrorMessage().should('not.exist');
  });
});
