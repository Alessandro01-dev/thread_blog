const { test, expect } = require("@playwright/test");
const { signUpAndLogIn } = require("./helpers");

test("logged user creates an article", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.goto("/newArticlePage");

  await page.locator('input[name="title"]').fill("E2E test article");
  await page.getByText("URL", { exact: true }).click();
  await page
    .locator('input[name="cover"]')
    .fill("https://example.com/cover.jpg");
  await page.locator(".react-select__control").click();
  await page.getByRole("option").first().click();
  await page.locator('input[name="readTimeValue"]').fill("5");
  await page.locator(".ql-editor").fill("Content written by Playwright.");
  await page.getByRole("button", { name: "Create Post" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByText(/of 51 total results/)).toBeVisible();
});

test("logged user comments an article", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.locator('a[href^="/detailsArticlePage/"]').first().click();

  await page.locator(".comment-area-container p").click();
  await expect(page.getByText("Comments (10)")).toBeVisible();
  await page.waitForLoadState("networkidle");

  const textarea = page.getByLabel("What are your thoughts?");
  await textarea.fill("Comment written by Playwright.");
  await expect(textarea).toHaveValue("Comment written by Playwright.");

  const [response] = await Promise.all([
    page.waitForResponse(
      (r) => r.url().includes("/comments") && r.request().method() === "POST",
    ),
    page.getByRole("button", { name: "Send" }).click(),
  ]);
  expect(response.status()).toBe(201);

  await expect(page.getByText("Comments (11)")).toBeVisible();
});
