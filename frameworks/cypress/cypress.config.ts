import { defineConfig } from 'cypress';

// Simplified configuration — demonstration version.
// Production config includes pre-flight env validation,
// auto-fixture creation, and extended reporter options.

export default defineConfig({
  e2e: {
    baseUrl: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    specPattern: 'specs/**/*.cy.ts',
    supportFile: 'support/commands.ts',

    defaultCommandTimeout: 8000,
    pageLoadTimeout: 30000,
    retries: { runMode: 1, openMode: 0 },

    reporter: 'cypress-mochawesome-reporter',
    reporterOptions: {
      reportDir: 'cypress-report',
      overwrite: true,
      html: true,
      json: true,
    },

    env: {
      // Demo defaults — override via environment variables in CI
      // See config/example.env for the full list
      username: 'standard_user',
      password: 'secret_sauce',
    },
  },
});
