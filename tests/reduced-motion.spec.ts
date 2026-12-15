import { expect, test } from "@playwright/test";
import { quiet } from "./helpers";

test.use({ reducedMotion: "reduce" });

test("reduced motion: no pinning, the labyrinth is a list, everything visible @mobile", async ({ page, context, isMobile }) => {
  await context.addInitScript(() => localStorage.setItem("sound-asked", "1"));
  await page.goto("/");
  // The pre-loader is a brief still (tests/loader.spec.ts); then no Lenis, motion layer off.
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  await expect(page.locator("html")).not.toHaveClass(/lenis/);

  if (isMobile) {
    // Phones: the list of cards (ProjectsList.tsx), every one showing at once: nothing rises.
    await expect(page.locator(".plist")).toBeVisible();
    await expect(page.locator(".plist")).not.toHaveAttribute("data-rise", /.*/);
    const cards = await page.locator(".plist-card").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(cards).toHaveLength(17);
    expect(cards.filter((o) => o !== "1")).toEqual([]);
    await expect(page.locator(".lab-pin")).toBeHidden();
    await expect(page.locator(".lab canvas")).toHaveCount(0);
  } else {
    // Projects: the 2D labyrinth. Five panels in the flow, all showing, no canvas.
    const projects = page.locator(".lab-project");
    await expect(projects).toHaveCount(5);
    for (const s of await projects.evaluateAll((els) => els.map((e) => ({ pos: getComputedStyle(e).position, o: getComputedStyle(e).opacity })))) {
      expect(s.pos).toBe("static");
      expect(s.o).toBe("1");
  }
  await expect(page.locator(".lab-stage")).not.toHaveCSS("position", "sticky");
  await page.locator(".lab-daylight").scrollIntoViewIfNeeded();
  await expect(page.locator(".lab canvas")).toHaveCount(0);
  // The other projects are a plain grid, every card showing.
  const others = await page.locator(".lab-other").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(others).toHaveLength(12);
  expect(others.filter((o) => o !== "1")).toEqual([]);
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
  await expect(page.getByText("22 projects selected from 1,600+ submissions", { exact: true })).toBeVisible();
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
