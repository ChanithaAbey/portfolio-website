import { expect, test } from "@playwright/test";
import { quiet } from "./helpers";

test("long experience entries can be fully read and PR links reached by keyboard", async ({ page, context }) => {
  test.setTimeout(60_000);
  await quiet(context);
  await page.goto("/#experience");
  await page.mouse.move(180, 180);
  await expect(page.locator(".voy-step.is-active")).toHaveCount(1);
  const bounds = await page.locator(".voy-pin").evaluate((pin) => {
    const viewport = pin.querySelector<HTMLElement>(".voy-stage")!.offsetHeight;
    const distance = parseFloat((pin as HTMLElement).style.getPropertyValue("--voy-scroll"));
    return {
      start: scrollY + pin.getBoundingClientRect().top + (pin as HTMLElement).offsetHeight - viewport - distance,
      distance,
    };
  });
  const read = new Set<string>();
  for (let sample = 0; sample <= 30; sample++) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), bounds.start + bounds.distance * sample / 30);
    await page.waitForTimeout(650); // Allow the existing scrub animation to settle.
    const visible = await page.locator(".voy-step.is-active").evaluate((step) => {
      const text = step.querySelector(".voy-text")!;
      if (getComputedStyle(text).opacity !== "1") return null;
      const last = step.querySelector(".voy-lines > li:last-child")!.getBoundingClientRect();
      const frame = step.querySelector(".voy-copy")!.getBoundingClientRect();
      return last.top >= frame.top - 1 && last.bottom <= frame.bottom + 1 ? (step as HTMLElement).dataset.step! : null;
    });
    if (visible) read.add(visible);
  }
  expect(read.size).toBe(7);
  expect(await page.locator('[data-entry="ieee-lead"] .voy-copy').evaluate((frame) =>
    frame.querySelector<HTMLElement>(".voy-text")!.offsetHeight <= (frame as HTMLElement).clientHeight,
  )).toBe(true);
  for (const link of await page.locator(".voy-lines a").all()) {
    await link.focus();
    await expect(link).toBeFocused();
    await expect(link.locator("xpath=ancestor::div[contains(@class, 'voy-text')]")).toHaveCSS("opacity", "1");
    await expect.poll(() => link.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const frame = element.closest(".voy-copy")!.getBoundingClientRect();
      return rect.top >= frame.top - 1 && rect.bottom <= frame.bottom + 1;
    })).toBe(true);
  }
  await page.setViewportSize({ width: 900, height: 600 });
  await expect.poll(() => page.locator('[data-entry="ieee-lead"] .voy-copy').evaluate((frame) =>
    frame.querySelector<HTMLElement>(".voy-text")!.offsetHeight <= (frame as HTMLElement).clientHeight,
  )).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.locator(".voy-text").evaluateAll((elements) =>
    elements.every((element) => {
      const style = getComputedStyle(element);
      return style.opacity === "1" && style.clipPath === "none" && style.visibility === "visible";
    }),
  )).toBe(true);
});
