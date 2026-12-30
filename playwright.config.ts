import { defineConfig, devices } from '@playwright/test'
import { SERVER_API_MOCK_PORT } from './e2e/support/server-api-mock'

const BASE_URL = 'http://localhost:3002'
const isCi = process.env.CI !== undefined

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/support/global-setup.ts',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  reporter: isCi ? [['github'], ['list']] : 'list',
  use: {
    baseURL: BASE_URL,
    locale: 'en-US',
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run start',
    env: {
      ENABLE_DEV_PAGES: 'true',
      GOOGLE_CLIENT_ID: 'e2e-google-client-id',
      API_INTERNAL_URL: `http://localhost:${String(SERVER_API_MOCK_PORT)}`,
    },
    url: BASE_URL,
    reuseExistingServer: !isCi,
  },
})
