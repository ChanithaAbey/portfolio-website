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
  // Without React nothing reports in, so the plate opens at its deadline (7 s).
  await expect(page.locator("html")).toHaveAttribute("data-loading", "out", { timeout: 10_000 });
  await expect(plate).toBeHidden({ timeout: 4_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
  await expect(plate).toBeHidden();
});

test("the portico opens when the page has reported ready, or at its deadline @mobile", async ({ page }) => {
  // Note the moment the doors part, and how far the progress line had got.
  await page.addInitScript(() => {
    new MutationObserver((_, mo) => {
      const root = document.documentElement;
      if (root.dataset.loading !== "out") return;
      const plate = document.querySelector<HTMLElement>("dialog.loader");
      (window as unknown as { opened: [number, number] }).opened = [performance.now(), Number(plate?.style.getPropertyValue("--portico-p") || 0)];
      mo.disconnect();
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-loading"] });
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-loading", "out", { timeout: 10_000 });
  const [at, progress] = await page.evaluate(() => (window as unknown as { opened: [number, number] }).opened);
  // Before the deadline (7 s) only a full line opens the doors: the progress follows real work.
  if (at < 6900) expect(progress).toBe(1);
  await expect(page.locator("dialog.loader")).toBeHidden({ timeout: 4_000 });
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
