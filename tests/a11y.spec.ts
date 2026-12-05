import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { quiet } from "./helpers";

/** BRIEF 14: zero serious or critical axe violations on home, /cv and one case study, in both themes. */
const pages = ["/", "/cv", "/work/optilearn"];

for (const theme of ["day", "night"] as const) {
  for (const path of pages) {
    test(`axe: ${path} in ${theme}`, async ({ page, context }) => {
      await quiet(context);
      await context.addInitScript((t) => localStorage.setItem("theme", t), theme);
      // Reduced motion so every element is in its final, visible state when scanned.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .exclude("iframe")
        .analyze();
      const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      const report = bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 5).join(" | ")}`);
      expect(report, report.join("\n")).toEqual([]);
    });
  }
}
