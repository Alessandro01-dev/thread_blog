const { test, expect } = require("@playwright/test");
const { logIn, signUpAndLogIn } = require("./helpers");

test("guest is redirected from protected page to login", async ({ page }) => {
  await page.goto("/newArticlePage");
  await expect(page).toHaveURL(/\/login/);
});

test("wrong credentials show an error", async ({ page }) => {
  await page.goto("/login");
  await logIn(page, "nobody@example.com", "wrong-password");
  await expect(page.locator(".alert-danger")).toBeVisible();
});

test("user can sign up, log in and reach protected page", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.goto("/newArticlePage");
  await expect(page).toHaveURL("/newArticlePage");
});

test("login page offers GitHub and Google sign-in", async ({ page }) => {
  await page.goto("/login");
  await expect(
    page.getByRole("button", { name: "Continue with GitHub" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
});

test("OAuth errors are explained on the login page", async ({ page }) => {
  await page.goto("/login?error=EmailInUse");
  await expect(
    page.getByText(/already registered with a password/),
  ).toBeVisible();

  await page.goto("/login?error=AccessDenied");
  await expect(
    page.getByText("Could not sign in. Please try again."),
  ).toBeVisible();
});

test("seeded demo accounts cannot be used to sign in", async ({ page }) => {
  await page.goto("/login");
  await logIn(page, "alex.rivers@example.com", "password123");
  await expect(page.locator(".alert-danger")).toBeVisible();
});
