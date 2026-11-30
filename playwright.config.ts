import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:6101' },
  webServer: {
    command: 'pnpm dev --port 6101 --strictPort',
    url: 'http://localhost:6101/jobs',
    timeout: 120000,
  },
});
