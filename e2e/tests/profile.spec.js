const { test, expect } = require("@playwright/test");
const { signUpAndLogIn } = require("./helpers");

test("guest visitors are redirected from the profile page to login", async ({
  page,
}) => {
  await page.goto("/profilePage");
  await expect(page).toHaveURL(/\/login/);
});

test("logged user edits name and surname", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.goto("/profilePage");

  await expect(page.getByLabel("Email")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Remove photo" })).toHaveCount(
    0,
  );

  await page.getByLabel("Name", { exact: true }).fill("Zelda");
  await page.getByLabel("Surname", { exact: true }).fill("Tester");
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page.getByText("Profile updated successfully!")).toBeVisible();
  await expect(page.getByText("Zelda Tester", { exact: true })).toBeVisible();
});

test("profile page is reachable from the profile menu", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.locator(".profile-card-container").click();
  await page.getByRole("link", { name: "Profile" }).click();

  await expect(page).toHaveURL(/\/profilePage/);
  await expect(
    page.getByRole("heading", { name: "Your profile" }),
  ).toBeVisible();
});
