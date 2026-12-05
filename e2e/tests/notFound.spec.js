const { test, expect } = require("@playwright/test");

test("unknown route shows the 404 page", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response.status()).toBe(404);
  await expect(page.getByText("This page could not be found.")).toBeVisible();

  await page.getByRole("link", { name: "Back to the homepage" }).click();
  await expect(page).toHaveURL("/");
});

test("article with an unknown id shows the 404 page", async ({ page }) => {
  const response = await page.goto(
    "/detailsArticlePage/000000000000000000000000",
  );
  expect(response.status()).toBe(404);
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});
