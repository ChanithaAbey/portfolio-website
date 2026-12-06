import { expect, test } from "@playwright/test";
import { quiet } from "./helpers";

test.use({ reducedMotion: "reduce" });

test("reduced motion: no pinning, slabs are a list, everything visible @mobile", async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem("sound-asked", "1"));
  await page.goto("/");
  // No loader, no Lenis, motion layer off.
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  await expect(page.locator("html")).not.toHaveClass(/lenis/);

  const slabs = page.locator("[data-slab]");
  await expect(slabs).toHaveCount(5);
  for (const pos of await slabs.evaluateAll((els) => els.map((e) => getComputedStyle(e).position))) {
    expect(pos).not.toBe("sticky");
    expect(pos).not.toBe("fixed");
  }
  // Nothing anywhere is pinned.
  const pinned = await page.evaluate(() =>
    // The contour fields are fixed backgrounds, not pins.
    [...document.querySelectorAll("main *:not(.contours-field)")].filter((e) => ["sticky", "fixed"].includes(getComputedStyle(e).position)).length,
  );
  expect(pinned).toBe(0);

  // All text is visible (no element left at entrance opacity), counters show final values.
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll("[data-reveal], [data-words], .port")].filter((e) => parseFloat(getComputedStyle(e).opacity) < 1).length,
  );
  expect(hidden).toBe(0);
  await expect(page.locator(".feat-figure").first()).toContainText("22 / 1,600+");
  // Achievements are a plain list: every step and every print shows.
  const feats = await page.evaluate(() =>
    [...document.querySelectorAll(".feat-text, .feat-print")].filter((e) => parseFloat(getComputedStyle(e).opacity) < 1 || getComputedStyle(e).clipPath !== "none").length,
  );
  expect(feats).toBe(0);
  // The hero letters do not animate.
  const anim = await page.evaluate(() => [...document.querySelectorAll(".hero-name [data-letter]")].map((e) => getComputedStyle(e).animationName));
  expect(anim.filter((a) => a !== "none")).toEqual([]);
});

test("reduced motion: page transitions are a short crossfade", async ({ page, context }) => {
  await quiet(context);
  await page.goto("/");
  await page.locator("a[href='/work/quantlib']").first().click();
  await expect(page).toHaveURL(/\/work\/quantlib$/);
  await expect(page.locator(".transition-canvas")).toBeHidden();
});
