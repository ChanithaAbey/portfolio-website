// Dev helper: screenshot pages. Usage: node scripts/shot.mjs <outDir> <path> [width] [theme] [fullPage] [reduced]
import { chromium } from "@playwright/test";
const [out, path = "/", width = "1440", theme = "day", full = "0", reduced = "0"] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: +width, height: +width < 600 ? 844 : 900 },
  reducedMotion: reduced === "1" ? "reduce" : "no-preference",
});
await ctx.addInitScript((t) => { localStorage.setItem("theme", t); localStorage.setItem("sound-asked", "1"); sessionStorage.setItem("loaded", "1"); }, theme);
const page = await ctx.newPage();
page.on("console", (m) => { if (m.type() === "error") console.log("console error:", m.text()); });
page.on("pageerror", (e) => console.log("page error:", e.message));
await page.goto(`http://localhost:${process.env.PORT ?? 3123}` + path, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
if (full === "1") {
  // scroll through to trigger lazy content
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 700) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(120); }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(800);
}
const name = `${out}/${path.replace(/[^a-z0-9]+/gi, "_") || "home"}-${width}-${theme}${reduced === "1" ? "-rm" : ""}.png`;
await page.screenshot({ path: name, fullPage: full === "1" });
console.log(name);
await browser.close();
