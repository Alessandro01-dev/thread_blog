const { test, expect } = require("@playwright/test");
const { uniqueEmail, signUp, logIn, signUpAndLogIn } = require("./helpers");

test("guest is redirected from protected page to login", async ({ page }) => {
  await page.goto("/newArticlePage");
  await expect(page).toHaveURL(/\/login/);
});

test("wrong credentials show an error", async ({ page }) => {
  await page.goto("/login");
  await logIn(page, "nobody@example.com", "wrong-password");
  await expect(page.getByRole("alert")).toBeVisible();
});

test("user can sign up, log in and reach protected page", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.goto("/newArticlePage");
  await expect(page).toHaveURL("/newArticlePage");
});
