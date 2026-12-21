import { expect, test } from "@playwright/test";

test.describe("Catalog, i18n, and accessibility", () => {
  test("renders semantic EN home, switches to ES, and toggles dark theme", async ({ page }) => {
    await page.goto("/");

    const skipLink = page.locator("a.skip-link");
    await expect(skipLink).toHaveAttribute("href", "#main-content");
    await expect(page.locator("h1.catalog-title")).toHaveText("Luis Sinisterra");

    const themeBtn = page.locator("#theme-toggle");
    await expect(themeBtn).toHaveAttribute("aria-pressed", "false");
    await themeBtn.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(themeBtn).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("link", { name: "ES", exact: true }).click();
    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator("h1.catalog-title")).toHaveText("Luis Sinisterra");
  });

  test("renders Essay I with cross-language link", async ({ page }) => {
    await page.goto("/articles/how-to-learn-with-your-own-custom-made-course/");
    await expect(page.locator("h1.paper-title")).toContainText(
      "How to LEARN with your own custom-made course",
    );

    await page.getByRole("link", { name: "ES", exact: true }).click();
    await expect(page).toHaveURL(/\/es\/articles\/como-aprender-con-tu-propio-curso-a-medida\/$/);
    await expect(page.locator("h1.paper-title")).toContainText(
      "Cómo APRENDER con tu propio curso a medida",
    );
  });

  test("keeps header on a single line at 375px mobile width", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/es/articles/como-aprender-con-tu-propio-curso-a-medida/");
    const headerBox = await page.locator("header.site-header").boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headerBox!.height).toBeLessThan(64);
  });
});
