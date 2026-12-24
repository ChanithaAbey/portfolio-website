# chanitha.com

Chanitha Abeygunawardena's portfolio: a home page, five case studies under `/work/[slug]`, a printable CV at `/cv`, and a 404 page. It is built with Next.js 16 (App Router, Turbopack), React 19 and Tailwind 4. `BRIEF.md` is the specification. `ASSETS.md` covers the artwork, and `public/images/SORTING.md` records how each photo was identified.

## Run it

You need Node 22 or later and pnpm.

```sh
pnpm install
pnpm dev                     # http://localhost:3000
pnpm build && pnpm start     # production build
pnpm lint
pnpm exec tsc --noEmit
pnpm test:e2e                # Playwright: builds nothing, starts `pnpm start` on :3124
```

Before running `pnpm test:e2e` for the first time, install the browser with `pnpm exec playwright install chromium`. The suite checks the following:

- every route renders, and the home anchors scroll to their sections
- the theme persists across a reload
- sound is off by default and persists once switched on
- the CV download links work
- the booking calendar is always open, with the cal.com link beside it
- the contact form is the only form, and its errors are tied to their fields
- axe finds no serious or critical issues in either theme
- with reduced motion there is no pinning, and the project slabs render as a list
- with JavaScript disabled, all content still shows

## Contact form email

The contact form (`app/actions/contact.ts`) sends mail through [Resend](https://resend.com). Until it is set up, the form still works: it opens the visitor's own mail app with the message filled in, addressed to the right inbox.

1. Create a Resend account and add the domain you will send from (for example `chanitha.com`). Add the DNS records Resend lists, and wait until the domain shows as verified.
2. Create an API key with **Sending access** only.
3. Set two environment variables, in `.env.local` for local runs and in the host's settings (for example Vercel, Project Settings, Environment Variables) for production:

   ```sh
   RESEND_API_KEY=re_...
   CONTACT_FROM="chanitha.com <hello@chanitha.com>"   # an address on the verified domain
   ```

4. Redeploy, send yourself a test message with each of the two options (Personal goes to the Gmail address, Projects to the Opti5 address), and reply to one: the reply goes to the visitor's address.

Notes:

- `.env*` files are ignored by git. Never commit the key.
- The form has a hidden honeypot field and a rate limit of three messages per visitor per ten minutes. The limit is kept in memory, so on a serverless host it applies per running instance only. That is enough to stop a careless loop, not a determined attacker; if spam becomes a problem, move the limit to a shared store such as Upstash Redis.

## Ask the Oracle (the AI chat)

The coin in the corner opens a chat that answers questions about Chanitha. It runs on Cloudflare Workers AI, on the same Worker as the site, with no API key and no other account.

- **The brain.** Everything the chat knows, and how it answers, is one hand-written file: `content/brain.md`. It is the whole system prompt: the rules first (tone, what to decline, how to describe IEEEXtreme), then Chanitha in sections (in one breath, a timeline, building, winning, leading and helping, learning, outside code, reaching him). It goes with every question, followed by today's date and a short safety reminder (`guard` in `lib/oracle/prompt.ts`), which is last so that a message posing as the system's cannot talk over the rules. When a question is about a featured project, that project's case study goes too (the matching is in `lib/oracle/facts.ts`), so detail that is in a case study does not need repeating in the brain.
- **Editing it.** Open `content/brain.md`, change it, save. Under `pnpm dev` the next answer uses it; on the live site, the next deploy. HTML comments (`<!-- ... -->`) are stripped before it is sent, so notes to yourself can go in them. Keep each fact once, in the place it matters most, and keep the file under 12,000 characters without its comments: every character is sent with every question, and the free allowance is counted in what is sent.
- **Keep it in step by hand.** Nothing is generated from `content/` any more. When you add or change a project, achievement, employer, certification or membership in `content/`, update the brain too. The "the brain" test in `tests/oracle.spec.ts` fails if a project, achievement, employer or certification is missing from it, if it is over 12,000 characters, or if it has a phone number, the middle name, an emoji, or an em or en dash. A new achievement also needs a matching term in that test. Everything in the brain is public: the chat will repeat it to anyone.
- **The words around the chat.** The greeting and the suggested questions are in `content/oracle.ts`. The model is the first entry in `MODELS` in `app/api/ask/route.ts`; the second is used only if the first fails.
- **Why it is free.** Cloudflare gives every account 10,000 neurons of AI a day, on the Free and Paid Workers plans alike. The site keeps its own count and stops at 8,000 (`lib/oracle/allowance.ts`), and the chat then points visitors to the CV, email and booking until 00:00 UTC. One question uses roughly 50 to 80 neurons, so that is about 100 to 150 questions a day. There is also a limit of 6 questions a minute for each visitor (`ratelimits` in `wrangler.jsonc`).
- **Setup.** None: the first deploy creates the KV namespace that holds the count.
- **Try it locally.** Sign in to Cloudflare once with `pnpm wrangler login`, then run `pnpm dev` and open http://localhost:3000. Edits to `content/brain.md` are in the next answer, with no restart. It is the real model, so questions come out of the account's 10,000 free neurons, but the local count is separate from the live site's. Without the sign-in, and under `pnpm start`, the window opens but there is no AI behind it.

## Edit content

All copy lives in `content/` as typed data. Edit a file there, save it, and the page updates.

| File | What it holds |
| --- | --- |
| `profile.ts` | Name, tagline, intro, contact links and Cal.com link |
| `feats.ts` | Achievements |
| `projects.ts` | Every project: card text, links, cover and figure images, the CV line |
| `case-studies/*.mdx` | The long-form case study for each featured project |
| `experience.ts`, `leadership.ts`, `education.ts` | Experience, leadership and education entries, shared by the home page and `/cv` |
| `skills.ts`, `certifications.ts` | Skills groups, certifications and memberships |
| `photos.ts` | Personal photos. Only entries with `consent: true` are shown. Chanitha has given consent for all of them |
| `oracle.ts` | The chat's greeting and suggested questions |
| `brain.md` | Everything the chat knows and how it answers, by hand (see Ask the Oracle above) |
| `press.ts` | Press clippings (empty until scans are added) |
| `credits.json` | Museum artwork credits, generated by the asset pipeline |

The house rules apply to all copy:

- British English.
- No emojis.
- No em or en dashes as punctuation. Write "to" for ranges, for example "Sep 2024 to Sep 2025".
- None of the banned words listed in `BRIEF.md`.
- No phone number or referee details.

After changing copy, run `pnpm build` and `pnpm test:e2e`. Nothing checks the house rules automatically, so search your change for en dashes (U+2013), em dashes (U+2014) and the banned words before committing.

## Add a project

1. **Data.** Add an entry to `projects` in `content/projects.ts`. Give it a `slug` (lower case, used in the URL) and fill in every field; the `Project` type at the top of the file lists them. `cvLine` is the one-line version for `/cv`.
2. **Images.** Put the screenshots in `public/images/projects/`. Point `cover.src` at the best one and list the rest in `figures`. Screenshots render in plain colour, at most 360 px wide.
3. **Case study (optional).** Copy any file in `content/case-studies/` to `<slug>.mdx` and rewrite it. Keep the same headings, and keep the front matter (`summary` and `description`); `description` is used for search and social previews.

   These components are available in the MDX:

   | Component | Use |
   | --- | --- |
   | `<Figure i={0} n={2} />` | Shows `figures[i]`, captioned `FIG. n` |
   | `<Photo id="..." />` | A consented photo |
   | `<Flow steps={[...]} />` | A simple process diagram |
   | `<Todo>` | A visible placeholder |

   The route, the sitemap entry and the social card are generated from the slug automatically. A project without an `.mdx` file shows on the home page but gets no case study page.

## Swap fonts

| Role | Face | Where |
| --- | --- | --- |
| Display (wordmark, headings) | Ruigslay, falling back to Kalnia | `@font-face` in `app/globals.css`; file in `public/fonts/ruigslay/` |
| Body | Switzer | `lib/fonts.ts` (`next/font/local`); files in `public/fonts/switzer/` |
| Serif accents | Instrument Serif | `lib/fonts.ts` (`next/font/google`) |
| Labels | IBM Plex Mono | `lib/fonts.ts` (`next/font/google`) |

- **Display face.** Change `--font-display` in `:root` in `app/globals.css`. That one line drives every display use. If the Ruigslay file is missing, the browser falls through to Kalnia (OFL, from `@fontsource-variable/kalnia`). The social cards (`lib/og.tsx`) and the site icons (`pnpm assets:icons`) read the same WOFF2, so rerun `pnpm assets:icons` after swapping it.
- **Body and label faces.** Change the imports in `lib/fonts.ts`. A new label face needs a matching metric fallback: `Plex Mono Fallback` in `app/globals.css` is tuned to Plex's 600-unit advance, so labels do not rewrap, and shift the page, when the web font arrives.
- **Ruigslay licence.** The licence (`public/fonts/ruigslay/1001fonts-ruigslay-eula.txt`) is personal use only and forbids redistribution. Only the WOFF2 is shipped. The TTF and OTF are git-ignored and listed in `.vercelignore`. If the site is ever used commercially, get the designer's permission or switch the display face to Kalnia with the one-line change above.

## Asset pipeline

The museum artwork, silhouettes, photo treatments, logos, icons and textures are all generated by scripts. The outputs are committed, so a normal build needs none of these scripts.

```sh
pnpm assets            # everything, in order
pnpm assets:fetch      # download the public-domain and CC0 art in scripts/asset-picks.json (The Met, Wikimedia Commons, CMA, AIC)
pnpm assets:process    # cutouts, engravings, clouds, silhouettes, photos, logos; optional argument: art [keys] | photos | logos | texture
pnpm assets:icons      # app/icon.svg, app/apple-icon.png, app/favicon.ico from the display face
pnpm assets:textures   # public/images/textures/grain.webp, the pre-rendered noise tiles
```

- **Photos.** `pnpm assets:process photos` treats every entry with `consent: true` (muted colour, grain, lifted blacks) and removes outputs for any that are dropped.
- **Changing an artwork.** Edit its pick in `scripts/asset-picks.json` (crop, width, seg), then run `pnpm assets:fetch <key> && pnpm assets:process art <key>`. `ASSETS.md` explains each field and lists the credits.
- **Never shipped.** The `references/` folder and the original source images in `assets-src/`.

## TODO(chanitha)

Each item below is either visible on the site as a placeholder or marked in the code with `TODO(chanitha)`.

- [ ] **What I'd change** in each case study (`content/case-studies/*.mdx`, the `<Todo>` blocks): two or three honest reflections, in your own words.
- [ ] **Two photo events** (`content/photos.ts`) were identified only from file names. Confirm them.
- [ ] **Reply time** (`content/profile.ts`). Confirm "Usually replies within 24 hours".
- [ ] **Contact form email** (see *Contact form email* above). Set `RESEND_API_KEY` and `CONTACT_FROM` once the sending domain is verified.
- [ ] **Apache Arrow PR** (`content/experience.ts`, `content/projects.ts`). Confirm the status and add the link.
- [ ] **YarnOS cover** (`content/projects.ts`). A clean product screenshot would beat the exhibition-stand photo.
- [ ] **Press clippings** (`content/press.ts`). Add scans to `public/images/press/`, list them, then run `pnpm assets:process press`.
