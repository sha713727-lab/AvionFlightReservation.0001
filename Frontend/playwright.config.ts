import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests run against a production build (`next build && next start`) with the API and a
 * seeded database already running. BASE_URL defaults to the local production server.
 * CHROME_PATH lets CI use a system Chrome instead of the downloaded browser.
 */
const chrome = process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {}

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:3100', trace: 'off', ...chrome },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, ...chrome }, testIgnore: /(mobile|budgets|a11y)\.spec\.ts/ },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...chrome }, testMatch: /mobile\.spec\.ts/ },
    { name: 'budgets', use: { ...devices['Desktop Chrome'], ...chrome }, testMatch: /(budgets|a11y)\.spec\.ts/ },
  ],
})
