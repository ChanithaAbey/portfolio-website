# Revision 2 notes

Decisions that `BRIEF-v2.md` does not cover, and the acceptance results (section 13).

## Needs Chanitha

- **Logos not found.** No official logo could be found for these, so Experience shows a typographic monogram. Please supply an SVG, or a PNG at least 96 px tall, for each and drop it in `assets-src/logos/`. Then add it to `LOGOS` in `scripts/process-images.ts`.
  - Anphaema International (monogram "AN")
  - Scarlet Fellows (monogram "SF")
- **Package installs.** After you approved installs, the brief's libraries are in: `@shadergradient/react`, `three`, `@react-three/fiber`, `@react-three/drei` and `resend`. The two build-time packages refused earlier stay replaced, because the replacements already produce the shipped art:
  - `@imgly/background-removal-node` (statue cutouts): replaced by a custom segmentation in `scripts/process-images.ts` (colour model, GrabCut-style refinement, guided filter, hand-traced outlines where needed).
  - `potrace` (silhouettes): replaced by marching squares plus Douglas-Peucker and quadratic smoothing.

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

### Step 4: hero

- **Layers.** Back to front: the sky, two far cloud studies, Piranesi's Temple of the Sibyl on its cliff, three gulls, two mid clouds, Daedalus behind the name, two near clouds in the lower corners, then the engraved coast and a cloud bank that wait below the frame for the dive. Each layer follows the pointer by 3 to 24 px (`data-depth`), and each cloud also drifts on its own.
- **Sky.** A CSS gradient with grain paints first and is what reduced-motion, Save-Data and software-GL visitors keep. ShaderGradient fades in over it on the first intent (pointer, touch, wheel, scroll or key), so Three never touches the first paint or Lighthouse. It mounts only while the hero is within 200 px of the viewport and is disposed when it leaves, so it never runs alongside the labyrinth. Pixel ratio is capped at 1.5 on desktop and 1 on phones (under the brief's caps: a soft gradient gains nothing from more). If the first 90 frames average under 25 fps, the device drops the sky for the rest of the visit.
- **ShaderGradient and three 0.187.** ShaderGradient 2.4 still includes a shader chunk (`cube_uv_reflection_fragment`) that later three releases removed. `HeroSkyCanvas.tsx` defines it as empty: it only matters with an environment map, and the "3d" light used here never sets one. The "env" light is avoided anyway, because it downloads HDR files from a third-party host.
- **Birds.** No public-domain bird study cut out cleanly (the swallow was dropped in step 2), so the gulls are drawn in code in black-figure style: obsidian by day, pale blue at night. Their wings flap with a CSS transform.
- **Name.** The two-line lockup, centred, cobalt by day and white at night. Daedalus stands behind it and is cut by it, fading out below the name so the line and buttons stay legible. The letters rise in with CSS on load (transform and opacity, replacing the old blur, which animated a filter).
- **Rotating line.** The four phrases slide up in turn with CSS only. React Bits' text components were not copied in: their versions depend on a motion library or set text from timers, and this needs neither. Screen readers get one static sentence in `.sr-only`; the animated copy is `aria-hidden`. With reduced motion the first phrase stands still.
- **The dive.** With JS and motion allowed, the hero is 275svh and its stage is sticky, so the layout is fixed from the first paint (no shift when GSAP arrives). Scrubbed over the 175svh: the letters part from the middle and rise, Daedalus lifts away, the clouds scale past the edges (the nearer, the faster), the engraved coast rises as the ground, and a cloud bank closes over the frame in the page ground colour. Without JS or with reduced motion the hero is one plain screen.
- **Landing on Athena** is finished in step 5. The cloud bank ends with its edge across the top of the frame, and About must start with Athena right under it. For now there is a gap of plain ground between them.
- **Anchor jumps.** A nav click made before the motion layer loads is a native jump, which Lenis used to halt part-way when it took over. Lenis now finishes any jump to the URL's hash target when it starts.
- **Day clouds** were reprocessed brighter (white tops, blue-grey shade). On the blue sky the old tint read as grey stains.
- **Tests touched.** The reduced-motion check now looks at `.hero-name` letters, the nav-anchor test uses the new labels and anchors, and the cal.com fallback expects `chanitha/30min`. The other stale expectations from steps 1 to 3 (old copy and ids) are left for step 10.
