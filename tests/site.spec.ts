import { expect, test } from "@playwright/test";
import { audioCount, countAudio, quiet, slugs } from "./helpers";

test.beforeEach(async ({ context }) => quiet(context));

test.describe("routes render", () => {
  test("home @mobile", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Chanitha Abeygunawardena");
    for (const id of ["about", "achievements", "projects", "experience", "skills", "contact"]) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  });

  test("/cv @mobile", async ({ page }) => {
    await page.goto("/cv");
    await expect(page.locator("h1")).toContainText("Chanitha Abeygunawardena");
    for (const h of ["Highlights", "Experience", "Projects", "Leadership", "Education", "Skills"]) {
      await expect(page.getByRole("heading", { name: h, exact: true })).toBeVisible();
    }
  });

  for (const slug of slugs) {
    test(`/work/${slug}`, async ({ page }) => {
      const res = await page.goto(`/work/${slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      for (const h of ["The problem", "Constraints", "What I built", "How it works", "What happened", "What I'd change"]) {
        await expect(page.getByRole("heading", { name: h, exact: true })).toBeVisible();
      }
      await expect(page.getByText("TODO(chanitha)")).toBeVisible();
      await expect(page.getByRole("link", { name: /Next project/ })).toBeVisible();
    });
  }

  test("404", async ({ page }) => {
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Lost" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Back to the start/ })).toHaveAttribute("href", "/");
  });
});

test("nav anchors scroll to their sections", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  for (const [label, id] of [
    ["About", "about"],
    ["Achievements", "achievements"],
    ["Experience", "experience"],
    ["Contact", "contact"],
    ["Projects", "projects"],
  ] as const) {
    // The nav hides while scrolling down; a short scroll up brings it back, as for a visitor.
    await page.mouse.wheel(0, -120);
    await expect(page.getByTestId("site-nav")).toBeInViewport();
    await page.getByTestId("site-nav").getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect
      .poll(async () => page.evaluate((i) => Math.round(document.getElementById(i)!.getBoundingClientRect().top), id), { timeout: 4000, message: `#${id} reaches the top` })
      .toBeLessThan(120);
  }
});

test("theme toggle persists across reloads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "day");
  await page.getByTestId("switch-theme").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
  await expect(page.getByTestId("switch-theme")).toHaveAttribute("aria-pressed", "true");
  await page.goto("/cv");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
});

test("sound is silent by default and the switch persists", async ({ page, context }) => {
  await countAudio(context);
  await page.goto("/");
  // Interact the way a visitor would, with sound still off.
  await page.getByTestId("site-nav").getByRole("link", { name: "Projects", exact: true }).hover();
  await page.getByTestId("hero-cv").hover();
  await page.mouse.click(5, 400);
  await page.waitForTimeout(500);
  expect(await audioCount(page)).toBe(0);
  await expect(page.getByTestId("switch-sound")).toHaveAttribute("aria-pressed", "false");

  await page.getByTestId("switch-sound").click();
  await expect(page.getByTestId("switch-sound")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.getByTestId("switch-sound")).toHaveAttribute("aria-pressed", "true");
});

test("sound prompt asks once", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => sessionStorage.setItem("loaded", "1"));
  await countAudio(context);
  const page = await context.newPage();
  await page.goto("/");
  const prompt = page.getByTestId("sound-prompt");
  await expect(prompt).toBeVisible({ timeout: 4000 });
  await prompt.getByRole("button", { name: /No thanks/ }).click();
  await expect(prompt).toBeHidden();
  expect(await audioCount(page)).toBe(0);
  await page.reload();
  await page.waitForTimeout(2200);
  await expect(prompt).toBeHidden();
  await context.close();
});

test("Book a Call opens the cal.com popup in place, from the hero and the nav", async ({ page }) => {
  for (const id of ["hero-book", "nav-book"]) {
    // A fresh page each time: the open popup would cover the next button.
    await page.goto("/", { waitUntil: "networkidle" });
    const btn = page.getByTestId(id);
    // Without JS it still goes straight to the booking page, never to #contact.
    await expect(btn).toHaveAttribute("href", "https://cal.com/chanitha/30min");
    const y = await page.evaluate(() => scrollY);
    await btn.click();
    await expect(page.locator("iframe[name='cal-embed=popup']")).toBeAttached({ timeout: 20000 });
    expect(page.url()).not.toContain("#");
    expect(await page.evaluate(() => scrollY)).toBe(y);
  }
});

test("CV download links exist @mobile", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-cv")).toHaveAttribute("href", "/chanitha-cv.pdf");
  await page.goto("/cv");
  await expect(page.getByTestId("cv-download")).toHaveAttribute("href", "/chanitha-cv.pdf");
  const res = await page.request.get("/chanitha-cv.pdf");
  expect(res.status()).toBe(200);
  for (const doc of ["/docs/deans-list.pdf", "/docs/scholarship-letter.pdf"]) {
    await expect(page.locator(`a[href="${doc}"]`).first()).toBeAttached();
    expect((await page.request.get(doc)).status()).toBe(200);
  }
});

test("contact: the calendar is always open, with the cal.com link beside it", async ({ page }) => {
  await page.goto("/#book");
  await expect(page.getByTestId("cal-fallback")).toHaveAttribute("href", "https://cal.com/chanitha/30min");
  // No button to press: the calendar's place is on the page from the start.
  await expect(page.getByRole("button", { name: /Book a 30-minute call/ })).toHaveCount(0);
  await expect(page.locator(".cal-frame")).toBeVisible();
  // Either is acceptable: the live embed, or the failure line if cal.com cannot load.
  const embed = page.locator("iframe[src*='cal.com']");
  await expect(embed.or(page.locator(".cal-failed")).first()).toBeVisible({ timeout: 20000 });
});

test("contact form: one form, errors tied to their fields", async ({ page }) => {
  await page.goto("/#contact");
  await expect(page.locator("form.cf")).toHaveCount(1);
  await page.getByRole("button", { name: "Send message" }).click();
  const name = page.getByLabel("Name");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toBeFocused();
  await expect(page.locator("#cf-name-error")).toHaveText("Please add your name.");
  await expect(page.locator("#cf-message-error")).toBeVisible();
  // The honeypot is out of reach.
  await expect(page.locator("#cf-website")).toHaveAttribute("tabindex", "-1");
});

test("page transition to a case study and back @mobile", async ({ page }) => {
  await page.goto("/");
  // The case link sits in the labyrinth, where a panel is only on screen at
  // its corner. Focus brings it there (as for a keyboard user), then Enter.
  const link = page.locator("a[href='/work/medusa']").first();
  await link.focus();
  await link.press("Enter");
  await expect(page).toHaveURL(/\/work\/medusa$/);
  await expect(page.locator("h1")).toHaveText("Medusa");
  await expect(page.locator(".transition-canvas")).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});

test("projects labyrinth: pinned, one panel at a time, keyboard reaches every panel", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const stage = page.locator(".lab-stage");
  await expect(stage).toHaveCSS("position", "sticky");
  const pin = await page.locator(".lab-pin").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + scrollY, span: r.height - innerHeight };
  });
  // Walk to each corner's hold and check that its panel, and only it, is on.
  const { holdProgress } = await import("../lib/labyrinth");
  for (let k = 0; k < 5; k++) {
    const y = pin.top + pin.span * holdProgress(k);
    await expect(async () => {
      await page.evaluate((y) => window.scrollTo(0, y), y);
      await expect(page.locator(`.lab-project[data-project="${k}"]`)).toHaveAttribute("data-on", "", { timeout: 1000 });
    }).toPass({ timeout: 10_000 });
    await expect(page.locator(".lab-project[data-on]")).toHaveCount(1);
  }
  // Keyboard: focusing a link in a panel that is off screen scrolls to it.
  await page.evaluate((y) => window.scrollTo(0, y), pin.top);
  await page.locator(".lab-project[data-project='3'] a").first().focus();
  await expect(page.locator(".lab-project[data-project='3']")).toHaveAttribute("data-on", "");
  // The other projects: all twelve gather in the last corridor, and focus reaches them too.
  await expect(page.locator(".lab-other")).toHaveCount(12);
  await page.evaluate((y) => window.scrollTo(0, y), pin.top);
  await page.locator(".lab-other a").first().focus();
  await expect(page.locator(".lab")).toHaveAttribute("data-others", "");
  await expect(page.locator(".lab-other[data-self]")).toContainText("Chanitha Abeygunawardena");
});
