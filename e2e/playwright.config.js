const { defineConfig, devices } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const { parseEnv } = require("node:util");

function readTestDbUrl() {
  const file = path.resolve(__dirname, ".env.test");
  const { DB_URL } = parseEnv(fs.readFileSync(file, "utf8"));
  if (!DB_URL) throw new Error("DB_URL mancante in e2e/.env.test");
  return DB_URL;
}

const PORT = 3100;

module.exports = defineConfig({
  testDir: "./tests",
  globalSetup: "./global-setup.js",
  workers: 1,
  fullyParallel: false,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run dev -- --port ${PORT}`,
    cwd: "..",
    env: { DB_URL: readTestDbUrl() },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
