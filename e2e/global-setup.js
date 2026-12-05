const { execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async () => {
  const backendDir = path.resolve(__dirname, "../backend");
  const envContent = fs.readFileSync(
    path.join(backendDir, ".env.test"),
    "utf8",
  );

  if (!/^DB_URL=.*\/thread_blog_test/m.test(envContent)) {
    throw new Error(
      "DB_URL in backend/.env.test non punta a thread_blog_test: stop.",
    );
  }

  execSync("node --env-file=.env.test seed.js", {
    cwd: backendDir,
    stdio: "inherit",
  });
};
