const { execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async () => {
  const envContent = fs.readFileSync(path.join(__dirname, ".env.test"), "utf8");

  if (!/^DB_URL=.*\/thread_blog_test/m.test(envContent)) {
    throw new Error(
      "DB_URL in e2e/.env.test non punta a thread_blog_test: stop.",
    );
  }

  execSync("node --env-file=.env.test seed/seed.js", {
    cwd: __dirname,
    stdio: "inherit",
  });
};
