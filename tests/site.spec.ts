import { expect, test, type Page } from "@playwright/test";
import { audioCount, countAudio, quiet, slugs } from "./helpers";

test.beforeEach(async ({ context }) => quiet(context));

test.describe("routes render", () => {
  test("home @mobile", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Chanitha Abeygunawardena");
    for (const id of ["about", "achievements", "projects", "experience", "education", "skills", "contact"]) {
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
      for (const h of ["The problem", "Constraints", "What I built", slug === "quantlib" ? "Testing and review" : "How it works", "What happened"]) {
        await expect(page.getByRole("heading", { name: h, exact: true })).toBeVisible();
      }
      await expect(page.getByText("TODO(chanitha)")).toHaveCount(0);
      await expect(page.getByRole("heading", { name: "What I'd change", exact: true })).toHaveCount(slug === "optilearn" ? 1 : 0);
      await expect(page.getByRole("link", { name: /Next project/ })).toBeVisible();
    });
  }

  test("/privacy, linked from the footer and the contact form @mobile", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".colophon").getByRole("link", { name: "Privacy notice" })).toHaveAttribute("href", "/privacy");
    await expect(page.locator("form.cf").getByRole("link", { name: "Privacy notice" })).toHaveAttribute("href", "/privacy");
    const res = await page.goto("/privacy");
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText("Privacy notice");
    for (const h of ["1. Who is responsible", "4. Cookies and browser storage", "8. Your rights"]) {
      await expect(page.getByRole("heading", { name: h, exact: true })).toBeVisible();
    }
  });

  test("404", async ({ page }) => {
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Lost" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Back to the start/ })).toHaveAttribute("href", "/");
  });
});

const landings = [
  ["About", "about"],
  ["Achievements", "achievements"],
  ["Projects", "projects"],
  ["Experience", "experience"],
  ["Education", "education"],
  ["Skills", "skills"],
  ["Contact", "contact"],
] as const;

async function expectLanding(page: Page, id: string) {
  await expect(page).toHaveURL(new RegExp(`#${id}$`));
  await expect(page.locator(".transition-canvas")).toBeHidden();
  await expect(page.locator(".transition-fade")).toBeHidden();
  await expect(page.locator(`#${id}`)).toBeFocused();
  await expect.poll(() => page.locator(`#${id}`).evaluate((section) => {
    const start = section.querySelector(".skills-scene, .wings-body") ?? section;
    const header = document.querySelector(".site-nav")?.getBoundingClientRect().bottom ?? 0;
    // Experience, drawn up under the labyrinth's hand-over, lands where the fade has
    // ended (its scroll-margin-top): its pinned stage at the top of the window.
    const lead = section.matches(".lab + .voyage") ? -parseFloat(getComputedStyle(section).scrollMarginTop) : 0;
    return Math.abs(start.getBoundingClientRect().top - header + lead);
  })).toBeLessThanOrEqual(2);
}

test("every desktop nav link lands at the start of its scene", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  for (const [label, id] of landings) {
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: label, exact: true }).click();
    await expectLanding(page, id);
    if (id === "experience" && await page.locator(".lab-stage").evaluate((stage) => getComputedStyle(stage).position === "sticky")) {
      await expect(page.locator(".lab-stage")).toHaveCSS("opacity", "0");
    }
  }
});

test("links from other routes and the compact menu land at the right scene @mobile", async ({ page }) => {
  await page.goto("/cv");
  const toggle = page.getByRole("button", { name: "Open menu" });
  const navigate = async (label: string) => {
    const compact = await toggle.isVisible();
    if (compact) await toggle.click();
    await page.getByRole("navigation", { name: compact ? "Mobile" : "Primary" }).getByRole("link", { name: label, exact: true }).click();
  };

  await navigate("Education");
  await expectLanding(page, "education");
  await navigate("Contact");
  await expectLanding(page, "contact");
  await page.locator("form.cf").getByRole("link", { name: "Privacy notice" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.locator("main a[href='/#contact']").click();
  await expectLanding(page, "contact");
});

test("an OS in dark mode leaves the page light, and a phone opted out of auto-darkening @mobile", async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "day");
  const scheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  if (isMobile) {
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", /^(only light|light only)$/);
    expect(scheme.split(" ").sort()).toEqual(["light", "only"]);
  } else {
    // Large screens: as before the phone fixes, no meta and a plain "light".
    await expect(page.locator('meta[name="color-scheme"]')).toHaveCount(0);
    expect(scheme).toBe("light");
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

test("hero: once it has assembled, its buttons are fully shown (nothing set up mid-entrance holds them) @mobile", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
  const ctas = page.locator(".hero-ctas");
  await expect(ctas).toHaveCSS("opacity", "1", { timeout: 10_000 });
  // The motion layer is set up in idle time around the entrance; give it the chance, then look again.
  await page.waitForTimeout(2500);
  await expect(ctas).toHaveCSS("opacity", "1");
  expect(await ctas.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).f)).toBe(0);
});

test("hero and nav: Download CV first, LinkedIn second, and a switch to the quick look", async ({ page }) => {
  await page.goto("/");
  // Book a Call lives in Contact and the footer only.
  await expect(page.getByTestId("hero-book")).toHaveCount(0);
  await expect(page.getByTestId("nav-book")).toHaveCount(0);
  await expect(page.locator(".hero-ctas a").first()).toHaveAttribute("href", "/chanitha-cv.pdf");
  await expect(page.getByTestId("hero-linkedin")).toHaveAttribute("href", /linkedin\.com/);
  await expect(page.getByTestId("hero-linkedin")).toHaveAttribute("target", "_blank");
  await expect(page.getByTestId("nav-cv")).toHaveAttribute("href", "/chanitha-cv.pdf");
  const nav = page.getByTestId("site-nav");
  for (const label of ["About", "Achievements", "Projects", "Experience", "Education", "Skills", "Contact"]) {
    await expect(nav.getByRole("link", { name: label, exact: true })).toBeVisible();
  }
  const view = nav.getByRole("group", { name: "How to read the site" });
  await expect(view.getByRole("link", { name: "Story" })).toHaveAttribute("aria-current", "page");
  await view.getByRole("link", { name: "Quick look" }).click();
  await expect(page).toHaveURL(/\/cv$/);
  await expect(page.getByTestId("site-nav").getByRole("link", { name: "Story" })).toBeVisible();
});

test("the CV is downloadable and the award letters are removed @mobile", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-cv")).toHaveAttribute("href", "/chanitha-cv.pdf");
  await expect(page.locator("#achievements a[href$='.pdf'], #education a[href$='.pdf']")).toHaveCount(0);
  await page.goto("/cv");
  await expect(page.getByTestId("cv-download")).toHaveAttribute("href", "/chanitha-cv.pdf");
  await expect(page.locator("main a[href$='.pdf']")).toHaveCount(1);
  const res = await page.request.get("/chanitha-cv.pdf");
  expect(res.status()).toBe(200);
  for (const doc of [
    "/docs/deans-list.pdf",
    "/docs/scholarship-letter.pdf",
    "/images/Edited%20Deans%20List.pdf",
    "/images/Edited%20Scholarship.pdf",
  ]) {
    expect((await page.request.get(doc)).status()).toBe(404);
  }
});

test("contact: no calendar on the page; Book a call opens the cal.com popup in place", async ({ page }) => {
  await page.goto("/#contact", { waitUntil: "networkidle" });
  // The calendar is not open on the page: it opens on top of it, on request.
  await expect(page.locator("iframe[src*='cal.com']")).toHaveCount(0);
  const btn = page.getByTestId("contact-book");
  // Without JS it still goes straight to the booking page.
  await expect(btn).toHaveAttribute("href", "https://cal.com/chanitha/30min");
  await btn.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await btn.click();
  await expect(page.locator("iframe[name='cal-embed=popup']")).toBeAttached({ timeout: 20000 });
  expect(await page.evaluate(() => scrollY)).toBe(y);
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

test("contact form: the inbox choice works from the keyboard and posts its value", async ({ page }) => {
  await page.goto("/#contact");
  const field = page.getByRole("combobox", { name: /Inbox/ });
  const posted = page.locator("form.cf input[name='to']");
  await expect(posted).toHaveValue("personal");
  await field.focus();
  await field.press("ArrowDown");
  await expect(field).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("option")).toHaveCount(2);
  await field.press("ArrowDown");
  await field.press("Enter");
  await expect(field).toHaveAttribute("aria-expanded", "false");
  await expect(field).toBeFocused();
  await expect(posted).toHaveValue("projects");
  await expect(field).toContainText("Opti5 Labs");
  // Escape closes without changing it.
  await field.press("ArrowDown");
  await field.press("ArrowUp");
  await field.press("Escape");
  await expect(posted).toHaveValue("projects");
  // And with the mouse: the open list sits above the fields under it.
  await field.click();
  await page.getByRole("option", { name: /Personal/ }).click();
  await expect(posted).toHaveValue("personal");
  await field.click();
  await page.getByRole("option", { name: /Opti5 Labs/ }).click();
  await expect(posted).toHaveValue("projects");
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

test("projects labyrinth on a phone: the other projects roll at scroll pace, then hold @mobile", async ({ page, isMobile }) => {
  test.skip(!isMobile, "On a desktop screen the grid fits and the script is the base one.");
  test.setTimeout(60_000);
  await page.goto("/");
  await expect(page.locator(".lab-stage")).toHaveCSS("position", "sticky");
  // The grid is taller than a phone screen: the pin grows by what the roll and
  // the hold take (lib/labyrinth.ts scriptFor), once the page has settled.
  const { SCRIPT, scriptFor } = await import("../lib/labyrinth");
  await page.waitForLoadState("load");
  await expect.poll(() => page.locator(".lab").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--lab-extra") || 0))).toBeGreaterThan(0);
  const m = await page.evaluate(() => {
    const grid = document.querySelector<HTMLElement>(".lab-others-list")!;
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;height:100svh";
    document.body.appendChild(probe);
    const unit = probe.offsetHeight / 100;
    probe.remove();
    const pin = document.querySelector(".lab-pin")!.getBoundingClientRect();
    return {
      shift: parseFloat(grid.style.getPropertyValue("--others-shift")),
      unit,
      extra: Number(getComputedStyle(document.querySelector(".lab")!).getPropertyValue("--lab-extra")),
      top: pin.top + scrollY,
      span: pin.height - document.querySelector<HTMLElement>(".lab-stage")!.offsetHeight,
    };
  });
  expect(m.shift).toBeGreaterThan(0);
  const script = scriptFor(m.shift / m.unit);
  expect(script.total).toBeGreaterThan(SCRIPT.total);
  expect(m.extra).toBeCloseTo(script.total - SCRIPT.total, 3);
  // A third of a screen after the grid has finished rolling, it is still all there.
  const i = script.stages.findIndex((s) => s.kind === "others");
  const at = script.starts[i] + script.stages[i].len * script.others.roll[1] + 30;
  const y = m.top + (m.span * at) / script.total;
  await expect(async () => {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    const s = await page.evaluate(() => ({
      o: Number(getComputedStyle(document.querySelector(".lab-others")!).opacity),
      roll: Number(document.querySelector<HTMLElement>(".lab-others-list")!.style.getPropertyValue("--lab-roll")),
    }));
    expect(s.o).toBeGreaterThan(0.9);
    expect(s.roll).toBe(1);
  }).toPass({ timeout: 10_000 });
});

test("labyrinth way out on a phone: the doorway light fills the screen, then the page scrolls on into Experience @mobile", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Larger screens keep the pinned hand-over.");
  test.setTimeout(60_000);
  await page.goto("/");
  await expect(page.locator(".lab-stage")).toHaveCSS("position", "sticky");
  const { SCRIPT, scriptFor } = await import("../lib/labyrinth");
  // The phone script is applied as the page settles (LabyrinthStage measure()):
  // it has no hand-over stage, so the scene ends in the light.
  await page.waitForLoadState("load");
  await expect.poll(() => page.locator(".lab").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--lab-extra") || 0))).not.toBe(0);
  expect(scriptFor(0).stages.some((s) => s.kind === "hand")).toBe(false);
  const m = await page.evaluate(() => {
    const pin = document.querySelector(".lab-pin")!.getBoundingClientRect();
    return {
      top: pin.top + scrollY,
      span: pin.height - document.querySelector<HTMLElement>(".lab-stage")!.offsetHeight,
      extra: Number(getComputedStyle(document.querySelector(".lab")!).getPropertyValue("--lab-extra") || 0),
    };
  });
  const total = SCRIPT.total + m.extra;
  const at = (vhFromEnd: number) => m.top + (m.span * (total - vhFromEnd)) / total;
  // No overlay over the page: the light is on the stage.
  await expect(page.locator(".lab-flash")).toHaveCount(0);
  const light = page.locator(".lab-stage .lab-light");
  // At the end of the scene the doorway's light fills the stage.
  await expect(async () => {
    await page.evaluate((y) => window.scrollTo(0, y), at(0));
    const s = await light.evaluate((el) => ({ o: Number(getComputedStyle(el).opacity), scale: new DOMMatrix(getComputedStyle(el).transform).a }));
    expect(s.o).toBe(1);
    expect(s.scale).toBeCloseTo(8, 1);
  }).toPass({ timeout: 10_000 });
  // Then the page scrolls on: the stage, the fade from its white, and
  // Experience follow one another, with nothing over or under them.
  const g = await page.evaluate(() => {
    const r = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    return {
      stage: r(".lab-stage"),
      fade: r(".lab-daylight"),
      voyage: r(".voyage").top,
      opacity: getComputedStyle(document.querySelector(".lab-stage")!).opacity,
    };
  });
  expect(g.opacity).toBe("1");
  expect(g.fade.height).toBeGreaterThan(0);
  expect(Math.abs(g.fade.top - g.stage.bottom)).toBeLessThanOrEqual(1);
  expect(Math.abs(g.voyage - g.fade.bottom)).toBeLessThanOrEqual(1);
});

test("hero on a phone: one plain screen, nothing tied to the scroll @mobile", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Large screens keep the dive.");
  await page.goto("/");
  await page.waitForLoadState("load");
  await expect(page.locator(".hero-stage")).toHaveCSS("position", "relative");
  const heights = await page.evaluate(() => [document.querySelector<HTMLElement>(".hero")!.offsetHeight, document.querySelector<HTMLElement>(".hero-stage")!.offsetHeight]);
  expect(heights[0]).toBe(heights[1]);
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, 300));
  await page.waitForTimeout(500);
  const s = await page.evaluate(() => ({
    ctas: getComputedStyle(document.querySelector(".hero-ctas")!).opacity,
    letter: getComputedStyle(document.querySelector(".hero-name [data-letter]")!).transform,
    ground: document.querySelector<HTMLElement>(".hero-ground")!.style.transform,
  }));
  expect(s).toEqual({ ctas: "1", letter: "none", ground: "" });
});

// The large-screen hero, whatever the window's size: a desktop pointer always
// gets the pinned stage and the dive (only MOBILE_QUERY, lib/motion.ts, is
// spared it). A short laptop window and a narrow one included.
for (const size of [{ width: 1440, height: 900 }, { width: 1280, height: 560 }, { width: 860, height: 900 }]) {
  test(`hero on a large screen (${size.width} x ${size.height}): pinned, and the dive runs`, async ({ page, isMobile }) => {
    test.skip(isMobile, "Phones get the still hero.");
    await page.setViewportSize(size);
    await page.goto("/");
    await page.waitForLoadState("load");
    await expect(page.locator(".hero-stage")).toHaveCSS("position", "sticky");
    const heights = await page.evaluate(() => [document.querySelector<HTMLElement>(".hero")!.offsetHeight, document.querySelector<HTMLElement>(".hero-stage")!.offsetHeight]);
    expect(heights[0]).toBeGreaterThan(heights[1] * 2);
    await page.waitForTimeout(1500);
    const y = Math.round(heights[1] * 0.9);
    await expect(async () => {
      await page.evaluate((y) => window.scrollTo(0, y), y);
      const s = await page.evaluate(() => ({
        stageTop: Math.round(document.querySelector(".hero-stage")!.getBoundingClientRect().top),
        ctas: Number(getComputedStyle(document.querySelector(".hero-ctas")!).opacity),
        gone: document.querySelectorAll(".hero .is-gone").length,
      }));
      expect(s.stageTop).toBe(0);
      expect(s.ctas).toBeLessThan(0.05);
      expect(s.gone).toBeGreaterThan(0);
    }).toPass({ timeout: 10_000 });
  });
}
