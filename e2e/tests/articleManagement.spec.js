const { test, expect } = require("@playwright/test");
const { signUpAndLogIn } = require("./helpers");

const cards = (page) => page.locator('a[href^="/detailsArticlePage/"]');

async function createArticle(page, title) {
  await page.goto("/newArticlePage");
  await page.locator('input[name="title"]').fill(title);
  await page.getByText("URL", { exact: true }).click();
  await page
    .locator('input[name="cover"]')
    .fill("https://example.com/cover.jpg");
  await page.locator(".react-select__control").click();
  await page.getByRole("option").first().click();
  await page.locator(".ql-editor").fill("Content written by Playwright.");
  await page.getByRole("button", { name: "Create Post" }).click();
  await expect(page).toHaveURL("/");

  await cards(page).filter({ hasText: title }).click();
  await expect(page).toHaveURL(/\/detailsArticlePage\/.+/);
}

async function deleteCurrentArticle(page) {
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page).toHaveURL("/");
}

test("author edits and deletes own article", async ({ page }) => {
  await signUpAndLogIn(page);
  await createArticle(page, "Article to manage");

  await expect(page.getByRole("link", { name: "Edit" })).toBeVisible();
  await page.getByRole("link", { name: "Edit" }).click();

  await expect(page).toHaveURL(/\/editArticlePage\/.+/);
  const titleInput = page.locator('input[name="title"]');
  await expect(titleInput).toHaveValue("Article to manage");
  await titleInput.fill("Article managed and edited");
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page).toHaveURL(/\/detailsArticlePage\/.+/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Article managed and edited" }),
  ).toBeVisible();

  await deleteCurrentArticle(page);
  await expect(page.getByText(/of 50 total results/)).toBeVisible();
});

test("delete asks for confirmation and can be cancelled", async ({ page }) => {
  await signUpAndLogIn(page);
  await createArticle(page, "Article to keep");

  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText(/This cannot be undone/)).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("link", { name: "Edit" })).toBeVisible();

  await deleteCurrentArticle(page);
});

test("other users cannot edit or delete an article", async ({
  page,
  browser,
}) => {
  await signUpAndLogIn(page);
  await createArticle(page, "Article of another author");
  const articleUrl = page.url();
  const editUrl = articleUrl.replace(
    "/detailsArticlePage/",
    "/editArticlePage/",
  );

  const otherContext = await browser.newContext();
  const otherPage = await otherContext.newPage();
  await signUpAndLogIn(otherPage);

  await otherPage.goto(articleUrl);
  await expect(
    otherPage.getByRole("heading", {
      level: 1,
      name: "Article of another author",
    }),
  ).toBeVisible();
  await expect(otherPage.getByRole("link", { name: "Edit" })).toHaveCount(0);
  await expect(otherPage.getByRole("button", { name: "Delete" })).toHaveCount(
    0,
  );

  await otherPage.goto(editUrl);
  await expect(otherPage).toHaveURL(articleUrl);
  await otherContext.close();

  await deleteCurrentArticle(page);
});
