import { test, expect } from "@playwright/test";

test("articles page hydrates without errors", async ({ page }) => {
  const problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });

  for (let i = 0; i < 3; i++) {
    await page.goto("/articles");
    await expect(page.locator("#article-category-filter")).toBeAttached();
  }

  expect(problems.filter((text) => /hydrat/i.test(text))).toEqual([]);
});
