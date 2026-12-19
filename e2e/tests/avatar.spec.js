const { test, expect } = require("@playwright/test");

test("authors without a profile picture get a monogram avatar", async ({
  page,
}) => {
  await page.goto("/articles");

  const avatar = page.locator(".article-author-avatar-container svg").first();
  await expect(avatar).toBeVisible();
  await expect(avatar.locator("text")).toHaveText(/^\p{Lu}{2}$/u);
});
