const { test, expect } = require("@playwright/test");

const cards = (page) => page.locator('a.article-card-link');

test("homepage lists articles with pagination", async ({ page }) => {
  await page.goto("/articles");
  await expect(page.getByText(/page 1 of \d+/)).toBeVisible();
  await expect(cards(page)).toHaveCount(8);

  await page.locator(".page-link", { hasText: /^2$/ }).click();
  await expect(page.getByText(/page 2 of \d+/)).toBeVisible();
});

test("article details show title and comments count", async ({ page }) => {
  await page.goto("/articles");
  const firstCard = cards(page).first();
  const title = (await firstCard.innerText()).trim();

  await firstCard.click();
  await expect(page).toHaveURL(/\/articles\/.+/);
  await expect(
    page.getByRole("heading", { level: 1, name: title }),
  ).toBeVisible();
  await expect(page.locator(".comment-area-container")).toContainText("10");
});

test("comments panel lists comments and loads more", async ({ page }) => {
  await page.goto("/articles");
  await cards(page).first().click();

  await page.locator(".comment-area-container p").click();
  await expect(page.getByText("Comments (10)")).toBeVisible();

  const comments = page.locator(".single-comment-main-container");
  await expect(comments).toHaveCount(2);

  await page.getByRole("button", { name: "Load more" }).click();
  await expect(comments).toHaveCount(4);
});

test("search by title filters the articles", async ({ page }) => {
  await page.goto("/articles");
  await page
    .getByRole("combobox", { name: "Search articles by title" })
    .fill("neurotech");
  await page.getByRole("button", { name: "Search" }).click();

  await expect(page).toHaveURL(/q=neurotech/);
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toContainText("Neurotech");
  await expect(page.getByText(/of 1 total results/)).toBeVisible();
});

test("category filter narrows the list", async ({ page }) => {
  await page.goto("/articles");
  await page.getByRole("combobox", { name: "Filter by category" }).click();
  await page.getByRole("option", { name: "Health", exact: true }).click();

  await expect(page).toHaveURL(/category=Health/);
  await expect(page.getByText(/page 1 of \d+/)).toBeVisible();
  await expect(page.getByText(/of 50 total results/)).toHaveCount(0);
});

test("filters are kept when changing page", async ({ page }) => {
  await page.goto("/articles?q=a");
  await page.locator(".page-link", { hasText: /^2$/ }).click();

  await expect(page).toHaveURL(/q=a&page=2/);
  await expect(page.getByText(/page 2 of \d+/)).toBeVisible();
});

test("no results shows a message and clears the filters", async ({ page }) => {
  await page.goto("/articles?q=zzzzzz");
  await expect(page.getByText("No articles match your search.")).toBeVisible();

  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL("/articles");
  await expect(cards(page)).toHaveCount(8);
});

test("typing 3 letters suggests articles and a click opens one", async ({
  page,
}) => {
  await page.goto("/articles");
  const search = page.getByRole("combobox", {
    name: "Search articles by title",
  });

  await search.fill("ne");
  await page.waitForTimeout(600);
  await expect(page.getByRole("listbox")).toHaveCount(0);

  await search.fill("neuro");
  const option = page.getByRole("option", { name: /Neurotech/ });
  await expect(option).toBeVisible();

  await option.click();
  await expect(page).toHaveURL(/\/articles\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Neurotech",
  );
});

test("suggestions can be used with the keyboard", async ({ page }) => {
  await page.goto("/articles");
  const search = page.getByRole("combobox", {
    name: "Search articles by title",
  });

  await search.fill("neuro");
  await expect(page.getByRole("option", { name: /Neurotech/ })).toBeVisible();

  await search.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);

  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/articles\/.+/);
});

test("suggestions respect the selected category", async ({ page }) => {
  await page.goto("/articles?category=Science");
  await page
    .getByRole("combobox", { name: "Search articles by title" })
    .fill("neuro");

  await expect(page.getByRole("option", { name: /Neurotech/ })).toBeVisible();
  await expect(
    page.getByRole("option", { name: /Neurodiversity/ }),
  ).toHaveCount(0);
});
