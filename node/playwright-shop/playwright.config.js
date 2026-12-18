import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    workers: 2,
    timeout: 15_000,
    use: {
        baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
        trace: 'retain-on-failure',
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
