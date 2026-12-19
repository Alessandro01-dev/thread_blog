import { test, expect } from "@playwright/test";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

async function openFirstArticle(page) {
  await page.goto("/articles");
  await page.locator("a.article-card-link").first().click();
  await expect(page).toHaveURL(/\/articles\/[a-f0-9]{24}$/);
}

test("share menu copies the article link", async ({ page }) => {
  await openFirstArticle(page);
  const articleUrl = page.url();

  await page.getByRole("button", { name: "Share article" }).click();
  await page.getByText("Copy link", { exact: true }).click();

  await expect(page.getByText("Link copied")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(articleUrl);
});

test("share menu opens the social share pages", async ({ page, context }) => {
  await context.route(/twitter\.com\/intent\/tweet/, (route) =>
    route.fulfill({ contentType: "text/html", body: "ok" }),
  );
  await openFirstArticle(page);
  const articleUrl = page.url();

  await page.getByRole("button", { name: "Share article" }).click();
  const [popup] = await Promise.all([
    context.waitForEvent("page"),
    page.getByText("X", { exact: true }).click(),
  ]);
  await popup.waitForURL(/twitter\.com\/intent\/tweet/);
  expect(popup.url()).toContain(encodeURIComponent(articleUrl));
});

test("article page exposes Open Graph metadata", async ({ page }) => {
  await openFirstArticle(page);
  const title = await page.getByRole("heading", { level: 1 }).innerText();
  const cover = await page
    .locator("img[alt='cover article image']")
    .getAttribute("src");

  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    title,
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    "content",
    "article",
  );
  const ogImage = await page
    .locator('meta[property="og:image"]')
    .getAttribute("content");
  expect(new URL(ogImage).pathname).toBe(new URL(cover, page.url()).pathname);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
});
