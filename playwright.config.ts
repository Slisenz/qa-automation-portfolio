import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { defineConfig, devices } from '@playwright/test';

if (existsSync('.env')) loadEnvFile();

export default defineConfig({
  testDir: './tests',
  timeout: 600_000,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.CRM_BASE_URL,
    trace: 'retain-on-failure',
  },
});
