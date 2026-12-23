import { expect, test } from "@playwright/test";

const origin = "https://chanitha.com";
const name = "Chanitha Abeygunawardena";
const shareCard = `${origin}/og/chanitha-abeygunawardena-v2.jpg`;

test("sitemap pages expose their metadata and structured data in server HTML", async ({ page, request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const urls = await page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    return [...doc.querySelectorAll("url > loc")].map((element) => element.textContent!);
  }, await sitemap.text());
  expect(urls).toContain(origin);
  expect(urls).toContain(`${origin}/cv`);
  expect(new Set(urls).size).toBe(urls.length);

  for (const url of urls) {
    await test.step(url, async () => {
      const canonical = new URL(url);
      expect(canonical.origin).toBe(origin);
      const response = await request.get(canonical.pathname, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(name);

      const metadata = await page.evaluate((source) => {
        const doc = new DOMParser().parseFromString(source, "text/html");
        const meta = (key: string) => doc.querySelector<HTMLMetaElement>(`meta[name="${key}"]`)?.content;
        return {
          h1: doc.querySelectorAll("h1").length,
          title: doc.title,
          description: meta("description"),
          robots: meta("robots"),
          ogImages: [...doc.querySelectorAll<HTMLMetaElement>('meta[property="og:image"], meta[property="og:image:url"]')].map((element) => element.content),
          twitterImages: [...doc.querySelectorAll<HTMLMetaElement>('meta[name="twitter:image"], meta[name="twitter:image:src"]')].map((element) => element.content),
          canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
          graphs: [...doc.querySelectorAll('script[type="application/ld+json"]')]
            .map((element) => JSON.parse(element.textContent ?? "")),
        };
      }, html);

      expect(metadata.h1).toBe(1);
      expect(metadata.title.trim()).not.toBe("");
      expect(metadata.description?.length ?? 0).toBeGreaterThanOrEqual(70);
      expect(metadata.description?.length ?? 0).toBeLessThanOrEqual(165);
      expect(metadata.canonical).toBe(url);
      expect(metadata.robots ?? "").not.toMatch(/\bnoindex\b/i);
      expect(metadata.graphs).toHaveLength(1);
      expect(metadata.graphs[0]["@context"]).toBe("https://schema.org");
      expect(metadata.graphs[0]["@graph"].length).toBeGreaterThan(0);

      // The share card is the only image any crawler is offered for the page.
      expect(metadata.ogImages).toEqual([shareCard]);
      expect(metadata.twitterImages).toEqual([shareCard]);
      const images = JSON.stringify(metadata.graphs).match(/https:\/\/chanitha\.com\/[^"]+\.(?:jpe?g|png|webp|avif)/g) ?? [];
      expect(new Set(images)).toEqual(new Set([shareCard]));

      if (url === origin) {
        const person = metadata.graphs[0]["@graph"].find((node: Record<string, unknown>) => node["@type"] === "Person");
        expect(person).toMatchObject({
          name,
          alternateName: expect.arrayContaining(["Chanitha", "Chanitha Disas", "Chanitha Disas Abeygunawardena"]),
          givenName: "Chanitha",
          additionalName: "Disas",
          familyName: "Abeygunawardena",
          sameAs: expect.arrayContaining([
            "https://www.linkedin.com/in/chanitha-abeygunawardena/",
            "https://github.com/ChanithaAbey",
          ]),
        });
        expect(person).not.toHaveProperty("telephone");
        expect(person.description).toContain("Mathematical Olympiad medallist");
        // The IEEEXtreme rank is for the page and llms.txt only.
        expect(metadata.description).not.toMatch(/IEEEXtreme/i);
        expect(JSON.stringify(metadata.graphs)).not.toMatch(/IEEEXtreme/i);
      }
    });
  }
});

test("robots exposes the sitemap without AI crawler disallows", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toMatch(/^Sitemap: https:\/\/chanitha\.com\/sitemap\.xml\s*$/im);

  const aiAgent = /^(?:GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|PerplexityBot|Perplexity-User|Google-Extended)$/i;
  for (const group of text.split(/\r?\n[\t ]*\r?\n/)) {
    const agents = [...group.matchAll(/^User-Agent:\s*([^#\r\n]+)$/gim)];
    if (agents.some(([, agent]) => aiAgent.test(agent.trim()))) {
      expect(group).not.toMatch(/^Disallow:[\t ]*[^#\s]/im);
    }
  }
});

test("llms.txt summarises the site without private details", async ({ request }) => {
  const response = await request.get("/llms.txt");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^text\/plain/);
  const text = await response.text();
  expect(text.startsWith(`# ${name}\n`)).toBe(true);
  for (const path of ["", "/cv", "/work/optilearn"]) expect(text).toContain(`(${origin}${path})`);
  expect(text).not.toMatch(/Disas|\+94/);
  const award = text.split("\n").filter((line) => line.startsWith("- IEEEXtreme 18.0"));
  expect(award).toHaveLength(1);
  expect(award[0]).toContain("later ruled ineligible under the minimum age rule");
});

test("missing pages return HTTP 404 with noindex", async ({ page, request }) => {
  for (const path of ["/this-does-not-exist", "/work/unknown"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    const robots = await page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      return [...doc.querySelectorAll<HTMLMetaElement>('meta[name="robots"]')].map((element) => element.content);
    }, await response.text());
    expect(robots.join(",")).toMatch(/\bnoindex\b/i);
  }
});
