import { defineConfig } from '@playwright/test';

const port = 8123;
// Locally the installed Chrome is used; CI installs Playwright's Chromium.
const channel = process.env.CI ? undefined : 'chrome';

export default defineConfig({
  testDir: 'tests/ui',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${port}/FiftyFifty/` },
  projects: [
    { name: 'chrome', use: { channel } },
    // Safari keeps history state where Chrome clears it, so navigation from panels runs in both.
    { name: 'webkit', use: { browserName: 'webkit' }, grep: /@webkit/ },
  ],
  webServer: {
    command: 'node tools/serve.mjs',
    url: `http://localhost:${port}/FiftyFifty/`,
    env: { PORT: String(port) },
    reuseExistingServer: false,
  },
});
