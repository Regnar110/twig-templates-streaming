import { test, expect } from "@playwright/test";

const layoutExpectations = [
  { width: 320, height: 140 },
  { width: 768, height: 65 },
  { width: 1280, height: 215 },
  { width: 1440, height: 215 },
];

test.describe("TME header layout metrics (tme.eu reference)", () => {
  for (const { width, height } of layoutExpectations) {
    test(`height ${height}px at ${width}px viewport`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.waitForSelector(".tme-header");
      const box = await page.locator(".tme-header").boundingBox();
      expect(box?.height).toBe(height);
    });
  }

  test("desktop shows stats bar and nav", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator(".tme-header__slogans")).toBeVisible();
    await expect(page.locator(".tme-header__menu")).toBeVisible();
    await expect(page.locator(".tme-header__top-bar")).toBeVisible();
  });

  test("tablet hides utility bar and nav", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto("/");
    await expect(page.locator(".tme-header__top-bar")).toBeHidden();
    await expect(page.locator(".tme-header__menu")).toBeHidden();
    await expect(page.locator(".tme-header__side-panel")).toBeVisible();
  });
});
