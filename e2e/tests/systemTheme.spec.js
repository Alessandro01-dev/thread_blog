const { test, expect } = require("@playwright/test");

test.describe("system dark preference", () => {
  test.use({ colorScheme: "dark" });

  test("first visit follows the system theme", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
    await expect(
      page.getByRole("button", { name: "Switch to light mode" }),
    ).toBeVisible();
  });

  test("an explicit choice wins over the system theme", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "light");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "light");
    await expect(
      page.getByRole("button", { name: "Switch to dark mode" }),
    ).toBeVisible();
  });
});
