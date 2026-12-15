import { expect, test } from "@playwright/test";

type Ink = { ready: () => number; progress: () => number; rushed: () => boolean; t0: number };
type Seen = { at: number; nav: number; ready: number; progress: number; rushed: boolean; shown: string; offset: string; star: string; gone?: number };

/** Note when the paper starts to leave, how far loading and the pen had got, and when it has gone. */
const watchExit = () => {
  const w = window as unknown as { __ink?: Ink; seen?: Seen };
  new MutationObserver(() => {
    const root = document.documentElement;
    if (!w.seen && document.querySelector(".ink[data-leaving]") && w.__ink)
      w.seen = {
        at: performance.now() - w.__ink.t0,
        nav: performance.now(),
        ready: w.__ink.ready(),
        progress: w.__ink.progress(),
        rushed: w.__ink.rushed(),
        shown: getComputedStyle(document.querySelector(".ink")!).display,
        offset: getComputedStyle(document.querySelector(".ink-wreath path")!).strokeDashoffset,
        star: getComputedStyle(document.querySelector(".ink-star")!).opacity,
      };
    if (w.seen && !w.seen.gone && !root.hasAttribute("data-loading")) w.seen.gone = performance.now();
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-leaving", "data-loading"] });
};

test("the first visit draws the wreath and repeat visits go straight to the hero @mobile", async ({ page }) => {
  // The paper paints and leaves before React, and even if no script file ever loads.
  await page.route("**/_next/static/chunks/*.js*", (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const paper = page.locator(".ink");
  await expect(paper).toBeVisible();
  // Two stems and ten leaves a side.
  await expect(paper.locator(".ink-wreath path")).toHaveCount(22);
  await expect(paper.locator(".ink-wreath path").first()).toHaveCSS("stroke-linecap", "round");
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/, { timeout: 6_000 });
  await expect(paper).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
  await expect(paper).toBeHidden();
});

test("the pen follows real loading, for at least 1.4 s, and the paper has gone by 3 s @mobile", async ({ page }) => {
  await page.addInitScript(watchExit);
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/, { timeout: 6_000 });
  const seen = await page.evaluate(() => (window as unknown as { seen: Seen }).seen);
  expect(seen.progress).toBe(1);
  // The star has settled in the wreath before the exit.
  expect(seen.star).toBe("1");
  // Before the cap (1.6 s from navigation, and the star's 0.25 s) only a finished
  // page lets the paper go, and then not before the drawing has had 1.4 s.
  if (seen.nav < 1850) expect(seen.ready).toBe(1);
  // (Past the cap the pen hurries, even if loading finishes as it does.)
  if (seen.ready === 1 && !seen.rushed) expect(seen.at).toBeGreaterThanOrEqual(1400);
  // The exit is 0.8 s; the paper has faded by 3 s from navigation, with room for a busy test machine.
  expect(seen.gone! - seen.nav).toBeGreaterThanOrEqual(750);
  expect(seen.nav).toBeLessThan(2600);
  // It lands at the top, on the hero.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator(".hero-ctas")).toBeInViewport();
});

test("a home section link bypasses the pre-loader @mobile", async ({ page }) => {
  await page.goto("/#about", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".ink")).toBeHidden();
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the finished wreath and star show briefly, then fade @mobile", async ({ page }) => {
    await page.addInitScript(watchExit);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/, { timeout: 3_000 });
    const seen = await page.evaluate(() => (window as unknown as { seen: Seen }).seen);
    // On screen, the wreath whole and the star in it, until it fades.
    expect(seen.shown).toBe("block");
    expect(seen.offset).toBe("0px");
    expect(seen.star).toBe("1");
    expect(seen.at).toBeGreaterThanOrEqual(300);
    expect(seen.gone! - seen.nav).toBeLessThan(1000);
  });
});
