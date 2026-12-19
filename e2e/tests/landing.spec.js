const { test, expect } = require("@playwright/test");
const { signUpAndLogIn } = require("./helpers");

test("guest sees the welcome page and can start reading", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Stories worth reading" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Start reading" }).click();
  await expect(page).toHaveURL("/articles");
  await expect(page.locator("a.article-card-link")).toHaveCount(8);
});

test("get started leads to the login page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Get started" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("logged user skips the welcome page", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.goto("/");
  await expect(page).toHaveURL("/articles");
});
