# Revision 2 notes

Decisions that `BRIEF-v2.md` does not cover, and the acceptance results (section 13).

## Needs Chanitha

- **Logos not found.** No official logo could be found for these, so Experience shows a typographic monogram. Please supply an SVG, or a PNG at least 96 px tall, for each and drop it in `assets-src/logos/`. Then add it to `LOGOS` in `scripts/process-images.ts`.
  - Anphaema International (monogram "AN")
  - Scarlet Fellows (monogram "SF")
- **Package installs were refused.** The permission check in this session refused `pnpm add` for `@imgly/background-removal-node` and `potrace`, so I did not install anything else. The libraries affected, and what replaced them:
  - `@imgly/background-removal-node` (statue cutouts): replaced by a custom segmentation in `scripts/process-images.ts` (colour model, GrabCut-style refinement, guided filter, hand-traced outlines where needed).
  - `potrace` (silhouettes): replaced by marching squares plus Douglas-Peucker and quadratic smoothing.
  - `three`, `@react-three/fiber`, `@react-three/drei` (labyrinth), `shadergradient` (hero sky) and `resend` (contact form) will be handled in their steps. If you approve installing them, the brief's libraries can be used as written.

## Decisions

### Step 1: clean-up

- **Section ids.** The home anchors are now `#about`, `#achievements`, `#projects`, `#experience`, `#skills` and `#contact`, matching the nav labels. The old `#feats` and `#work` ids are gone. Case study "Back to all projects" links point to `/#projects`.
- **`/cv` heading.** No visible heading read "Recruiter view"; that wording was in the page description and the old switch. The page title is "CV" and the description no longer mentions recruiters. The `<h1>` stays the name in Ruigslay, as section 10.6 asks.
- **CV kicker line.** The old `SWE | FinTech | AI&ML | Data Sci` tagline is deleted. `/cv` and the social card use the hero lines instead.
- **Credentials marquee.** The proof strip under the hero is removed. The hero hands straight over to About (section 4).
- **Letters.** `proofDocs` is renamed `letters`. Each letter link reads "Letter (PDF)" next to its achievement, and names the letter in full on `/cv` education.
- **Skills.** The "Certified" group is no longer a skill group. Certifications render as their own quiet list (section 10.3).

### Step 2: assets

- **Sources.** Statues come from Wikimedia Commons, where the best museum photographs of the famous pieces are public domain or CC0: Canova's Daedalus and Icarus, the Louvre Athena, the Winged Victory, the Palazzo Massimo Minotaur, the Apollo Belvedere, Thorvaldsen's Vulcan and Righetti's Flying Mercury. Icarus is cut out of Goltzius's engraving (The Met), because no public-domain sculpture of Icarus photographs cleanly. Artefacts, engravings, clouds and vases come from The Met. Every object is licence-checked by `scripts/fetch-assets.ts`.
- **Credits for Commons photos** override the title, artist and date, because Commons metadata names the file and the photographer.
- **Dropped picks.** I dropped the swallow (painted on silk, so it does not cut out cleanly), one Constable cloud study (watercolour on paper, so the paper cannot be keyed out), and the Athena Promachos vase figure (its glaze is too worn to trace).
- **Engravings** are one theme-neutral alpha mask each, filled black in Day and pale blue (#C9D8FF) in Night by CSS. This halves the files, and switching theme costs nothing. Engravings and clouds sit in the background, so their largest variant is 1.5x rather than 2x.
- **Photo consent.** Every photo in `public/images/` now has `consent: true`, as you stated. The formerly unused files were renamed and added to `content/photos.ts` (see `public/images/SORTING.md`). `YARNOS.jpeg` was a byte-identical duplicate of `projects/yarnos.jpg` and is deleted. `projects/OptiLearn1.jpg` stays unused.
- **Photo treatment.** Muted colour (82% saturation), lifted blacks and about 6% grain, written at 840 px (photos) or 720 px (screenshots). That is 2x the 420 px and 360 px display caps. The duotone option is kept for later use but no photo uses it.
- **Project screenshots** are plain colour. The dithered covers and the cursor reveal are removed (`Reveal.tsx`, `generated/projects/`).
- **Removed.** The ASCII Apollo (`AsciiBust.tsx`, `content/ascii-apollo.txt`, `scripts/make-ascii.ts`), the dithered art in `public/images/generated/art/` and `assets-src/met/`. One dither texture remains for background use: `public/images/textures/dither-temple.png`.
- **Handshake logo** renders in black, not its brand lime (#D3FB52), which disappears on the paper ground.
- **IEEE RAS logo** is published white for dark grounds. The colour file fills it IEEE blue.
- **Weight.** The largest file a visitor can download is the coastline engraving at 1.5x (about 1 MB as AVIF). It loads lazily in the footer. I will recheck it in the step 9 performance pass.

### Step 3: design system

- **Night mode** is now a cobalt ground: white display type and text, pale blue (#C9D8FF) meta text and links, obsidian panels, tabs and medallions, and an abyss footer. Day keeps marble paper with obsidian text and cobalt display type, panels and medallions. New semantic tokens: `--display`, `--panel-bg`, `--tab-bg`, `--medallion`, `--contour`, `--dot` and `--print-mat`.
- **Contour field.** `pnpm assets:textures` writes a 1200 px seamless tile of contour lines (`public/images/textures/contours.svg`, 101 KB before compression). A fixed layer uses it as a mask filled with `--contour`, so it is obsidian at 11% by day and light blue at 35% at night. It drifts diagonally once every four minutes using a transform only, and stands still with reduced motion.
- **Pedestal.** The reference's Ionic pedestal is built from two real photographs: the Met's Ionic capital on the fluted shaft of the Met's column. The column's own Corinthian top is hidden behind the capital, and the shaft fades out at the foot.
- **Components** live in `components/poster/`: `Callout` (uppercase heading, Newsreader body, chevron), `Chevron` (plain or boxed), `LabelTab`, `Panel`, `Medallion` (with `spill` so artefacts can break out of the circle), `Print` (white mat, hairline, mono caption, tilt, capped at 420 px or 360 px for screenshots), `Pedestal`, `Silhouette` and `NumberDot`. Styles are in `app/poster.css`.
- **`/dev/kit`** shows each piece next to its crop of the reference. It and its crop route (`/dev/kit/ref/[name]`) run only in development: production answers 404, the page is `noindex`, and `robots.txt` disallows `/dev/`. The reference image is read from `references/` at request time and never copied into `public/`.

