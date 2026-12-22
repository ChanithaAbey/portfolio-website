import fs from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { certifications } from "../content/certifications";
import { experienceSteps, fellowships, work } from "../content/experience";
import { feats } from "../content/feats";
import { leadership } from "../content/leadership";
import { profileFacts } from "../content/profile";
import { otherProjects, projects } from "../content/projects";
import { brainText, MAX_BRAIN } from "../lib/oracle/brain";
import { createCleaner, plainText } from "../lib/oracle/stream";
import { quiet, SRI_LANKAN_MOBILE } from "./helpers";

/** "Ask the Oracle". The AI itself is stood in for: `pnpm start` has none. */
const answer = (page: Page, body: string, status = 200) =>
  page.route("**/api/ask", (route) => route.fulfill({ status, body, contentType: status === 200 ? "text/plain" : "application/json" }));

test.beforeEach(async ({ context }) => quiet(context));

const coin = (page: Page) => page.getByRole("button", { name: "Ask the Oracle" });
const chat = (page: Page) => page.getByRole("dialog", { name: "Ask the Oracle" });

test("asks a question and shows the answer, with only trusted links live @mobile", async ({ page }) => {
  await answer(page, "He built **OptiLearn**. See the [case study](/work/optilearn) or [this](https://example.com/x).\n\n- One\n- Two");
  await page.goto("/");
  await coin(page).click();
  await chat(page).getByLabel("Your question").fill("What did he build?");
  const sent = page.waitForRequest("**/api/ask");
  await page.keyboard.press("Enter");
  expect((await sent).postDataJSON()).toEqual({ messages: [{ role: "user", content: "What did he build?" }] });
  await expect(chat(page).locator("strong")).toHaveText("OptiLearn");
  await expect(chat(page).locator(".oracle-turn li")).toHaveText(["One", "Two"]);
  await expect(chat(page).getByRole("link", { name: "case study" })).toHaveAttribute("href", "/work/optilearn");
  await expect(chat(page).getByRole("link", { name: "this" })).toHaveCount(0);

  // A follow-up takes the conversation with it.
  await chat(page).getByLabel("Your question").fill("And then?");
  const next = page.waitForRequest("**/api/ask");
  await page.keyboard.press("Enter");
  expect((await next).postDataJSON().messages.map((m: { role: string }) => m.role)).toEqual(["user", "assistant", "user"]);
});

test("says so when the day's allowance is used up, and offers other ways", async ({ page }) => {
  await answer(page, JSON.stringify({ error: "resting" }), 503);
  await page.goto("/");
  await coin(page).click();
  await chat(page).getByRole("button", { name: "Who is Chanitha?" }).click();
  await expect(chat(page).getByText("will be back tomorrow")).toBeVisible();
  await expect(chat(page).getByRole("link", { name: "CV", exact: true })).toHaveAttribute("href", "/cv");
});

test("opens and closes from the keyboard, and gives the focus back", async ({ page }) => {
  await page.goto("/");
  await coin(page).focus();
  await page.keyboard.press("Enter");
  await expect(chat(page).getByLabel("Your question")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(chat(page)).toBeHidden();
  await expect(coin(page)).toBeFocused();
});

test("is not on the CV", async ({ page }) => {
  await page.goto("/cv");
  await page.waitForLoadState("networkidle");
  await expect(coin(page)).toHaveCount(0);
});

test("the API turns away anything that is not a question, and says when there is no AI", async ({ request }) => {
  const ask = (data: unknown) => request.post("/api/ask", { data });
  expect((await ask({})).status()).toBe(400);
  expect((await ask({ messages: [{ role: "system", content: "x" }] })).status()).toBe(400);
  expect((await ask({ messages: [{ role: "user", content: "x".repeat(401) }] })).status()).toBe(400);
  const res = await ask({ messages: [{ role: "user", content: "Who is Chanitha?" }] });
  expect(res.status()).toBe(503);
  expect(await res.json()).toEqual({ error: "unavailable" });
});

for (const theme of ["day", "night"] as const) {
  test(`axe: the open chat in ${theme}`, async ({ page, context }) => {
    await context.addInitScript((t) => localStorage.setItem("theme", t), theme);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await answer(page, "An answer with a [link](/#contact).");
    await page.goto("/");
    await coin(page).click();
    await chat(page).getByRole("button", { name: "Who is Chanitha?" }).click();
    await expect(chat(page).locator(".oracle-turn").getByText("An answer with")).toBeVisible();
    await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).include("#oracle").include(".oracle-coin").analyze();
    expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}

test("the stream: house style, reasoning left out, usage reported once", async () => {
  // However the text is cut up, it comes out the same.
  const text = "<|channel>thought\nHmm.<channel|>From 2024\u2013 2025 \u2014 and on \u{1F680} he built it.";
  for (const size of [1, 3, 7, 200]) {
    const clean = createCleaner();
    let out = "";
    for (let i = 0; i < text.length; i += size) out += clean(text.slice(i, i + size));
    expect(out + clean("", true)).toBe("From 2024 to 2025, and on he built it.");
  }

  const events = [
    { choices: [{ delta: { reasoning_content: "Let me think" } }] },
    { choices: [{ delta: { content: "He built " } }] },
    { choices: [{ delta: { content: "OptiLearn." } }] },
    { choices: [], usage: { prompt_tokens: 10, completion_tokens: 5 } },
  ];
  const bytes = new TextEncoder().encode(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("") + "data: [DONE]\n\n");
  const source = new ReadableStream<Uint8Array>({
    start(c) {
      for (let i = 0; i < bytes.length; i += 11) c.enqueue(bytes.slice(i, i + 11));
      c.close();
    },
  });
  const ends: unknown[] = [];
  const reply = await new Response(plainText(source, { onEnd: (u) => ends.push(u), empty: "Nothing" })).text();
  expect(reply).toBe("He built OptiLearn.");
  expect(ends).toEqual([{ prompt_tokens: 10, completion_tokens: 5 }]);
});

/**
 * content/brain.md is written by hand, so this is what keeps it in step with
 * content/: a new project, achievement, employer or certification fails here
 * until the brain mentions it.
 */
test("the brain: everything in content/ is in it, and it keeps the house rules", () => {
  const file = fs.readFileSync("content/brain.md", "utf8");
  const brain = brainText(file);
  const plain = (s: string) => s.replace(/[\u2018\u2019]/g, "'").toLowerCase();
  const missing: string[] = [];
  const need = (what: string, name: string) => {
    if (!plain(brain).includes(plain(name))) missing.push(`${what}: ${name}`);
  };

  for (const p of projects) need("project", p.name);
  for (const p of otherProjects.filter((p) => !p.self && p.name !== "Open source")) need("project", p.name);

  // An achievement's title is display copy, so each has a term the brain must hold.
  // A new achievement fails until it gets one here, and the brain mentions it.
  const achievements: Record<string, string> = {
    seamo: "SEAMO",
    ieeextreme: "IEEEXtreme 18.0",
    cursor: "Cursor Colombo Buildathon",
    deepmind: "DeepMind",
    scholarship: "Achiever's Award and Scholarship",
    "deans-list": "Dean's List",
    "iit-gold": "National Gold",
    edexcel: "7 A*",
    "lyceum-gold": "ten gold awards",
  };
  for (const f of feats) {
    if (achievements[f.id]) need("achievement", achievements[f.id]);
    else missing.push(`achievement: ${f.id} (add a term for it to this test)`);
  }

  // Employers and organisations: each name in an org line ("A, B (note)" is A and B).
  const orgs = [...work, ...fellowships, ...experienceSteps, ...leadership].flatMap((e) =>
    e.org.split(/, (?!The )/).map((o) => o.replace(/\s*\(.*\)/, "").trim()),
  );
  for (const org of new Set(orgs)) need("organisation", org);

  for (const c of certifications) need("certification", c.title);

  expect(missing, "Add these to content/brain.md").toEqual([]);
  expect(brain.length, `content/brain.md is ${brain.length} characters without its comments`).toBeLessThanOrEqual(MAX_BRAIN);

  // House rules, over the whole file, comments included.
  expect(file).not.toMatch(SRI_LANKAN_MOBILE);
  expect(file).not.toMatch(/tel:/i);
  expect(file, "no middle name").not.toMatch(new RegExp(`\\b${profileFacts.middleName}\\b`, "i"));
  expect(file).not.toMatch(/\p{Extended_Pictographic}/u);
  expect(file, "no em or en dashes").not.toMatch(/[\u2013\u2014]/);
});
