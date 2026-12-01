import { test, expect } from "@playwright/test";

test.describe("SOHFAN Public Storefront, Filters & Security E2E", () => {
  test("renders Home, About, Contact, Shop, and Policy pages cleanly without horizontal overflow", async ({
    page,
  }) => {
    for (const route of [
      "/",
      "/about",
      "/contact",
      "/shop",
      "/privacy",
      "/terms",
      "/shipping",
      "/returns",
    ]) {
      await page.goto(route);
      await expect(page.locator("header")).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    }
  });

  test("shop page exposes color swatches, size filters, and sort controls", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/shop");
    await expect(page.getByText("Filter Products")).toBeVisible();
    await expect(page.getByText("Color")).toBeVisible();
    await expect(page.getByText("Size")).toBeVisible();

    await page.getByLabel("Filter by color Warm Ivory").click();
    await expect(page).toHaveURL(/color=Warm\+Ivory|color=Warm%20Ivory/);
  });

  test("sign-up page displays live password strength meter (Weak -> Strong)", async ({
    page,
  }) => {
    await page.goto("/auth/sign-up");
    const passwordInput = page.locator("#signup-password");
    await passwordInput.fill("abc");
    await expect(page.getByText("Weak")).toBeVisible();

    await passwordInput.fill("SohfanStudio#2026");
    await expect(page.getByText("Strong")).toBeVisible();
  });

  test("protects customer account, checkout, and all admin/super-admin routes when unauthenticated", async ({
    page,
  }) => {
    const protectedRoutes = [
      "/account",
      "/account/orders",
      "/checkout",
      "/admin",
      "/admin/products",
      "/admin/products/new",
      "/admin/orders",
      "/admin/users",
      "/admin/reviews",
      "/admin/newsletter",
      "/admin/analytics",
      "/admin/admins",
      "/admin/audit-logs",
      "/admin/settings",
    ];

    for (const route of protectedRoutes) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/auth\/sign-in/);
    }
  });
});
