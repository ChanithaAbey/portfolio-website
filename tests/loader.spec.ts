import { expect, test } from "@playwright/test";

test("the first visit opens through the portico and repeat visits go straight to the hero @mobile", async ({ page }) => {
  // The entrance and skip control also work before React is available.
  await page.route("**/_next/static/chunks/*.js*", (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const plate = page.getByRole("dialog", { name: "Opening the portfolio" });
  await expect(plate).toBeVisible();
  await expect(plate).toHaveJSProperty("open", true);
  await expect(plate.locator(".portico-progress")).toBeVisible();
  await expect(plate.locator(".portico-progress")).toHaveCSS("height", "2px");
  await expect(page.locator("html")).toHaveAttribute("data-loading", "out");
  await expect(plate).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
  await expect(plate).toBeHidden();
});

test("visitors can skip the opening from the keyboard @mobile", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const skip = page.getByRole("button", { name: "Skip intro" });
  // showModal moves focus into the plate; the skip control is the first tab stop.
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
  await expect(page.locator(".hero-ctas")).toBeInViewport();
});

test("a home section link bypasses the opening @mobile", async ({ page }) => {
  await page.goto("/#about", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".loader")).toBeHidden();
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
});
