import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/funcionales',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:4173', locale: 'es-CO', timezoneId: 'America/Bogota', screenshot: 'only-on-failure' },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  webServer: { command: 'node tests/servidor.js', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
});
