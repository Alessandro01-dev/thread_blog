const { expect } = require("@playwright/test");

const PASSWORD = "Password123!";

const uniqueEmail = () =>
  `e2e-${Date.now()}-${Math.floor(Math.random() * 1e4)}@example.com`;

async function signUp(page, email) {
  await page.goto("/login");
  await page.getByRole("tab", { name: "Sign up" }).click();
  await page.getByPlaceholder("Name", { exact: true }).fill("Test");
  await page.getByPlaceholder("Surname").fill("User");
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password", { exact: true }).fill(PASSWORD);
  await page.getByPlaceholder("Confirm Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign up", exact: true }).click();
  await expect(page.getByText("Account created successfully!")).toBeVisible();
}

async function logIn(page, email, password = PASSWORD) {
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
}

async function signUpAndLogIn(page) {
  const email = uniqueEmail();
  await signUp(page, email);
  await logIn(page, email);
  await expect(page).toHaveURL("/articles");
  return email;
}

module.exports = { PASSWORD, uniqueEmail, signUp, logIn, signUpAndLogIn };
