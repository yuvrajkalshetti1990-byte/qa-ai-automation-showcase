// Jira: PROJ-42 — Positive Login Path
// AC-1: Given valid credentials, user is redirected to /inventory
// AC-2: Given successful login, no error message is displayed

import { test, expect } from '@playwright/test';
import { LoginPage } from '../../frameworks/playwright/pages/LoginPage';

test.describe('PROJ-42 | Positive Login Path', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  // AC-1: Given valid credentials, user is redirected to /inventory
  test('should redirect to /inventory on valid login', async ({ page }) => {
    console.log('[STEP] Entering valid credentials');
    const username = process.env.SAUCE_USERNAME ?? 'standard_user';
    const password = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

    await loginPage.login(username, password);

    console.log('[NAV] url=%s', page.url());
    await expect(page).toHaveURL(/\/inventory/);
  });

  // AC-2: Given successful login, no error message is displayed
  test('should not display an error message on valid login', async ({ page }) => {
    console.log('[STEP] Submitting valid credentials');
    await loginPage.login('standard_user', 'secret_sauce');

    console.log('[ASSERT] Checking error element is absent');
    await expect(page.getByTestId('error')).not.toBeVisible();
  });
});
