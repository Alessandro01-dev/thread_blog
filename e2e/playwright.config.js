const { defineConfig, devices } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const { parseEnv } = require("node:util");

function readTestDbUrl() {
  const file = path.resolve(__dirname, "../backend/.env.test");
  const { DB_URL } = parseEnv(fs.readFileSync(file, "utf8"));
  if (!DB_URL) throw new Error("DB_URL mancante in backend/.env.test");
  return DB_URL;
}

const target = process.env.TARGET === "next" ? "next" : "mern";

const BACKEND_PORT = 4546;
const FRONTEND_PORT = 5174;
const NEXT_PORT = 3100;

const targets = {
  mern: {
    baseURL: `http://localhost:${FRONTEND_PORT}`,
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
        url: `http://localhost:${FRONTEND_PORT}`,
        reuseExistingServer: false,
        timeout: 60_000,
      },
    ],
  },
  next: {
    baseURL: `http://localhost:${NEXT_PORT}`,
    webServer: [
      {
        command: `npm run dev -- --port ${NEXT_PORT}`,
        cwd: "../web",
        env: { DB_URL: target === "next" ? readTestDbUrl() : "" },
        url: `http://localhost:${NEXT_PORT}`,
        reuseExistingServer: false,
        timeout: 120_000,
      },
    ],
  },
};

module.exports = defineConfig({
  testDir: "./tests",
  globalSetup: "./global-setup.js",
  workers: 1,
  fullyParallel: false,
  reporter: "list",
  use: { baseURL: targets[target].baseURL, trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: targets[target].webServer,
});
