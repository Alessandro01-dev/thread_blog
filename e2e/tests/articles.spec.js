const { test, expect } = require("@playwright/test");

const cards = (page) => page.locator('a[href^="/detailsArticlePage/"]');

test("homepage lists articles with pagination", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/page 1 of \d+/)).toBeVisible();
  await expect(cards(page)).toHaveCount(4);

  await page.locator(".page-link", { hasText: /^2$/ }).click();
  await expect(page.getByText(/page 2 of \d+/)).toBeVisible();
});

test("article details show title and comments count", async ({ page }) => {
  await page.goto("/");
  const firstCard = cards(page).first();
  const title = (await firstCard.locator(".card-title").innerText()).trim();

  await firstCard.click();
  await expect(page).toHaveURL(/\/detailsArticlePage\/.+/);
  await expect(
    page.getByRole("heading", { level: 1, name: title }),
  ).toBeVisible();
  await expect(page.locator(".comment-area-container")).toContainText("10");
});

test("comments panel lists comments and loads more", async ({ page }) => {
  await page.goto("/");
  await cards(page).first().click();

  await page.locator(".comment-area-container p").click();
  await expect(page.getByText("Comments (10)")).toBeVisible();

  const comments = page.locator(".single-comment-main-container");
  await expect(comments).toHaveCount(2);

  await page.getByRole("button", { name: "Load more" }).click();
  await expect(comments).toHaveCount(4);
});
