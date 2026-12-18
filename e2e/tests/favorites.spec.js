const { test, expect } = require("@playwright/test");
const { signUpAndLogIn } = require("./helpers");

test("guest visitors are sent to login when saving an article", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add to favorites" }).first().click();
  await expect(page).toHaveURL(/\/login/);
});

test("guest visitors are redirected from the favorites page to login", async ({
  page,
}) => {
  await page.goto("/favoritesPage");
  await expect(page).toHaveURL(/\/login/);
});

test("logged user saves and removes an article from favorites", async ({
  page,
}) => {
  await signUpAndLogIn(page);
  await page.goto("/");

  const card = page.locator("article.article-card").first();
  const title = (await card.locator(".article-card-link").innerText()).trim();

  await card.getByRole("button", { name: "Add to favorites" }).click();
  await expect(
    card.getByRole("button", { name: "Remove from favorites" }),
  ).toBeVisible();

  await page.locator("#profile-dropdown").click();
  await page.getByRole("link", { name: "Favorites" }).click();
  await expect(page).toHaveURL("/favoritesPage");
  await expect(
    page.getByRole("link", { name: title, exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Remove from favorites" }).click();
  await expect(page.getByText("No favorites yet")).toBeVisible();
});

test("bookmark on the article page saves the article", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.goto("/");
  await page.locator('a[href^="/detailsArticlePage/"]').first().click();
  await expect(page).toHaveURL(/\/detailsArticlePage\/.+/);

  await page.getByRole("button", { name: "Add to favorites" }).click();
  await expect(
    page.getByRole("button", { name: "Remove from favorites" }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("button", { name: "Remove from favorites" }),
  ).toBeVisible();
});
