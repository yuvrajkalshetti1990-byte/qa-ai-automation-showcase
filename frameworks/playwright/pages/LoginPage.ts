export class LoginPage {
  constructor(private page: import('@playwright/test').Page) {}

  async navigate(): Promise<void> {
    await this.page.goto('/');
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.getByTestId('username').fill(username);
    await this.page.getByTestId('password').fill(password);
    await this.page.getByTestId('login-button').click();
  }

  async getErrorMessage(): Promise<string | null> {
    return this.page.getByTestId('error').textContent();
  }
}
