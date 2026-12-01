const { defineConfig, devices } = require("@playwright/test");

const BACKEND_PORT = 4546;
const FRONTEND_PORT = 5174;
const frontendUrl = `http://localhost:${FRONTEND_PORT}`;

module.exports = defineConfig({
  testDir: "./tests",
  globalSetup: "./global-setup.js",
  workers: 1,
  fullyParallel: false,
  reporter: "list",
  use: { baseURL: frontendUrl, trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node --env-file=.env.test server.js",
      cwd: "../backend",
      env: { PORT: String(BACKEND_PORT) },
      url: `http://localhost:${BACKEND_PORT}/blogPosts`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: `npm run dev -- --port ${FRONTEND_PORT} --strictPort`,
      cwd: "../frontend",
      env: { VITE_BASE_SERVER_URL: `http://localhost:${BACKEND_PORT}` },
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
