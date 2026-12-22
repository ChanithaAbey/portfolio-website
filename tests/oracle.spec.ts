import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { createCleaner, plainText } from "../lib/oracle/stream";
import { quiet } from "./helpers";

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
