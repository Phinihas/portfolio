import { defineConfig, devices } from '@playwright/test';

const PROD = 'http://localhost:4173';
const DEV = 'http://localhost:5199';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: PROD, trace: 'retain-on-failure' },
  webServer: [
    { command: 'npm run build && npx vite preview --port 4173 --strictPort', url: PROD, reuseExistingServer: true, timeout: 120_000 },
    { command: 'npx vite --port 5199 --strictPort --bypass-lock', url: DEV, reuseExistingServer: true, timeout: 60_000 },
  ],
  projects: [
    // Production build (with the real security headers)
    { name: 'desktop', testIgnore: /dev-server/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', testIgnore: /dev-server/, use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: 'mobile', testIgnore: /dev-server/, use: { ...devices['Pixel 7'] } },
    { name: 'safari', testIgnore: /dev-server/, use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    // Development server (React StrictMode double-mount)
    { name: 'dev-chrome', testMatch: /dev-server/, use: { ...devices['Desktop Chrome'], baseURL: DEV, viewport: { width: 1440, height: 900 } } },
    { name: 'dev-safari', testMatch: /dev-server/, use: { ...devices['Desktop Safari'], baseURL: DEV, viewport: { width: 1440, height: 900 } } },
  ],
});
