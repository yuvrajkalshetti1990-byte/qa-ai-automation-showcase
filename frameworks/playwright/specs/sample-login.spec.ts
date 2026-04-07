// Jira: PROJ-42 — Positive Login Path
// AC-1: Given valid credentials, user is redirected to /inventory

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('PROJ-42 | Positive Login Path', () => {
  // AC-1: Given valid credentials, user is redirected to /inventory
  test('should redirect to /inventory on valid login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    // Env vars guarded — documented fallback prevents CI crashes
    const username = process.env.SAUCE_USERNAME ?? 'standard_user';
    const password = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

    console.log('[STEP] Logging in as %s', username);
    await loginPage.login(username, password);

    console.log('[NAV] url=%s', page.url());
    await expect(page).toHaveURL(/\/inventory/);
  });
});
