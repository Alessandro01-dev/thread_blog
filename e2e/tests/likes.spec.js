const { test, expect } = require("@playwright/test");
const { signUpAndLogIn } = require("./helpers");

async function openFirstArticle(page) {
  await page.goto("/articles");
  await page.locator("a.article-card-link").first().click();
  await expect(page).toHaveURL(/\/articles\/.+/);
}

test("guest visitors are sent to login when liking an article", async ({
  page,
}) => {
  await openFirstArticle(page);
  await page.getByRole("button", { name: "Like article" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("logged user likes and unlikes an article", async ({ page }) => {
  await signUpAndLogIn(page);
  await openFirstArticle(page);

  const likeButton = page.getByRole("button", { name: "Like article" });
  const initial = Number((await likeButton.innerText()).trim());

  await likeButton.click();
  await expect(likeButton).toHaveAttribute("aria-pressed", "true");
  await expect(likeButton).toHaveText(String(initial + 1));

  await page.reload();
  await expect(likeButton).toHaveAttribute("aria-pressed", "true");
  await expect(likeButton).toHaveText(String(initial + 1));

  await likeButton.click();
  await expect(likeButton).toHaveAttribute("aria-pressed", "false");
  await expect(likeButton).toHaveText(String(initial));
});
