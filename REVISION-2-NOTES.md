# Revision 2 notes

Decisions that `BRIEF-v2.md` does not cover, and the acceptance results (section 13).

## Needs Chanitha

- **3D scan licences (section 6).** Thank you for the three STL files in `assets-src/3d/`. Their MyMiniFactory pages refuse automated visits, so I could not read the licence fields:
  - `smk52-kas255-athena-pallas-giustiniani.stl`: a cast from the SMK Royal Cast Collection. SMK says it released these scans into the public domain, and the brief lists SMK casts as CC0, so **I am using it for Athena in About**. Please glance at the licence on its page (https://www.myminifactory.com/object/3d-print-52556) and tell me if it says anything other than CC0 or CC BY.
  - `3867-athens-archaeological-museum-minotaur-5-repaired.stl` (Athens) and `museo-nazionale-romano-palazzo-massimo-2475-ff-10.stl` (Palazzo Massimo): **on hold**. The Sketchfab copy of the Athens bust is CC BY-NC-SA, which the brief rules out. Please check the licence on https://www.myminifactory.com/object/3d-print-43450 and https://www.myminifactory.com/object/31151. If either is CC0 or CC BY, say which and I'll put it in the labyrinth. Until then the Minotaur stays the flat cutout.
  - The STL files are 35 to 59 MB, so they are git-ignored. Only the converted GLBs (under 2 MB each) are committed.

- **Package installs.** After you approved installs, the brief's libraries are in: `three`, `@react-three/fiber`, `@react-three/drei` and `resend`. `@shadergradient/react` was removed again in revision 2.1. The two build-time packages refused earlier stay replaced, because the replacements already produce the shipped art:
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

- **Night mode** (superseded by revision 2.1, section 3): Night is no longer cobalt everywhere. Sections alternate between a neutral ground (marble by day, obsidian by night) and a full blue one, set per section with `data-ground="blue|neutral"`. On a neutral ground at night: white display type, cobalt panels, tabs and medallions, links in the light cobalt tint (#8C9EE6, 7.6:1 on obsidian). On a blue ground in either mode: white type, black panels and tabs, white medallions by day and black ones at night. Semantic tokens from this step stay: `--display`, `--panel-bg`, `--tab-bg`, `--medallion`, `--contour`, `--dot`, `--print-mat`, plus `--engraving`.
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

### Revision 2.1, sections 1, 1A and 2: hero fixes, moving grain, a tamer cobalt

- **Hero layers now.** Back to front: the fixed CSS sky, two painted cloud studies high up, three gulls, two painted cloud studies at the sides, the back of a low cloud bank, the engraved Daedalus and Icarus scene, the middle and front of the bank, then the veil for the end of the dive. No statue and no temple. Pointer depth runs from 4 px (far clouds) to 28 px (front bank).
- **The engraving at rest.** Its top quarter (Daedalus and Icarus in the engraved storm clouds) peeks up from the foot of the frame, fading in at its top and sides, between the back and middle banks. On phones it peeks further (42%) and shifts so the two figures sit mid-frame. The dive raises the rest of it as before.
- **The cloud bank is procedural**, rendered at build time by `pnpm assets:textures clouds` (soft metaball puffs, domain-warped with fbm noise, lit from above, toned to Day and Night). Pre-rendering means clean edges every time and no shader at run time: three 2400 x 640 images per theme, 11 to 19 KB each as AVIF. No NOAA or NASA photographs were needed. The four painted studies stay only high in the sky, where they read cleanly. The near-corner ones were removed.
- **Sky.** ShaderGradient is gone from the hero, and from the project (`pnpm remove`), with its shader-chunk workaround and the software-GL and slow-frame guards it needed. The hero sky is the fixed CSS gradient: marble at the horizon, pale blue, the faded cobalt at the top by day; black-blue (#0D1330) down to the faded cobalt at night. Achievements never got a ShaderGradient, so there was nothing to remove there.
- **Night hero buttons** are white with cobalt text, as on a blue ground, since the hero is a blue scene at night.
- **Moving grain (1A).** One layer for the whole site; the old static grain, the paper texture and the hero's own SVG grain are gone. `pnpm assets:textures grain` writes six 256 px tiles of one-pixel specks into a 768 x 512 sprite (73 KB). A fixed layer a tile larger than the viewport jumps between twelve whole-pixel offsets with `steps()`, about 16 times a second. Only `transform` animates, so the layer is rasterised once. `image-rendering: pixelated` keeps each speck one CSS pixel and crisp at 2x. The image loads after the page's load event, on idle, so it never competes with the first paint or LCP. With reduced motion it stays, still. With `prefers-contrast: more` it is off.
- **Grain blend: normal, not overlay.** Overlay and soft-light leave pure white and pure black untouched, so on marble paper and obsidian the grain would vanish while showing on blue. The specks are black and white on transparent instead, so dark specks show on paper, light ones on black, and both on blue. One strength then reads alike on every ground: 5.5% by day, 5% at night.
- **Cobalt.** `--cobalt` is #3752BE (6.8:1 with white, 6.2:1 on marble). Derived: `--cobalt-deep` #2B42A0 (hover and pressed), `--cobalt-light` #8C9EE6 (links and meta on obsidian, 7.6:1), `--cobalt-wash` #ECEFF8 (tinted paper). `/dev/kit` shows it beside #3B52B0 and #3F54A6 on full blue grounds with white text, a medallion and buttons. Updated with it: the favicon and apple icon (`pnpm assets:icons`), the OG image, `/cv` print colour, the cal.com embed brand colour, the page-transition fallback and the photo duotone colour in `process-images.ts`. The `theme-color` meta follows the top of the hero sky: #5068C6 by day, #0D1330 at night (the toggle updates it).
- **Screenshots** for review are in `review/v2.1/`, which is gitignored: the hero at rest in Day and Night at 1440 and 390 px, dive frames, grain crops at 1x and 2x, GIFs of the grain moving, and a short screen recording.

### Revision 2.1, section 8: hero columns

- **Asset.** The Met's marble column (250646) is already a whole column, from base to Corinthian capital. It was fetched again at the museum's full 4000 px (`srcMax: 4800`) and re-cut with the BiRefNet matte (`scripts/matte.py`, seg method `"matte"`). At 200% the new cut has cleaner capital edges and no halo. The same file feeds the Pedestal shaft, which gets the cleaner cut too. The right column is the left one mirrored: there is no matching photographed pair.
- **Placement.** `--col-vis` is how much of each shaft shows: 10vw on desktop, never closer than 16 px to the name (the lockup is about 4.8 name-sizes wide, so the limit is computed from `--name-size`), and a 10 px sliver on phones. Each column is at least 1.12 stage-heights tall, so its base is always below the frame. The shaft is about 13vw wide on desktop, a quarter of it off-screen. The capitals sit just under the top edge, partly behind the nav.
- **Depth.** The nearest layer (z 12), moving 3 px with the pointer. The inner face is shaded by a gradient masked with the column's own image, so the shade never spills onto the sky: a bluish haze by day, deep blue at night. A faint contact shadow sits on the cloud bank beside each column.
- **Entablature** was left out: across the top edge it boxed the sky in, which the brief allows dropping.
- **Scroll.** In the first 26% of the dive the columns slide out and slightly up into the corners and grow by 12%, as if the camera walks past them. The letters now start parting at 26%, once the columns have gone. Scrolling back brings them back. With reduced motion or no JS they stand still.
- **Night grade.** The statue Night grade moved onto the tamer cobalt (shadows #141C4A to #2E4296, light #9AA9E2 to #F4F6FF), so the columns read as pale blue-white marble with deep blue shadows. The other statues pick it up when they are re-cut.
- **Review files** in `review/v2.1/`: `hero-1440-day.png`, `hero-1440-night.png`, `hero-390-day.png`, `hero-390-night.png`, `hero-1440-day-reduced.png`, and the recordings `columns-dive-day.webm` and `columns-dive-night.webm`.

### Buttons (Chanitha's feedback after section 8)

- **No movement on hover.** The magnetic pull on the CTAs and the arrow nudges inside buttons are gone. Hover changes colour only, and the hover and click sounds stay.
- **Book a Call is the main CTA** in the hero and the nav (solid). Download CV is the secondary (outline) in the hero, and the nav keeps a smaller outline CV button from the `sm` breakpoint up.
- **Book a Call opens the cal.com popup in place** (`components/ui/BookCallButton.tsx`): the 30-minute event in month view, themed to the brand, never a scroll to Contact. The embed script starts loading on hover or focus, so the popup is usually ready by the click. Without JS, or with a modifier click, the link opens cal.com/chanitha/30min in a new tab.

### Revision 2.1, sections 5 and 7: BiRefNet re-cuts, no visible genitals

- **Matting.** rembg with `birefnet-general-lite` re-cut Athena, Nike, Vulcan, the Minotaur and the column. It also cut the two new picks below. It beat the colour-model cutouts on every statue at 200% zoom (details in `ASSETS.md`). The full `birefnet-general` model gave the same edges with a model four times the size, so the lite model is the default.
- **Section 7 audit.** Apollo, Hermes, Icarus, the Forge of Vulcan and the unused Daedalus failed. Apollo is now the draped Apollo Citharoedus (Vatican). Hermes is cropped above the hips. The forge print is cropped to its top band. Icarus is now Stefano della Bella's falling Icarus (The Met 376761), draped and seen from behind. Daedalus and the Piranesi Temple of the Sibyl were dropped from the hero in section 1; their files, picks and credits are now deleted. Everything else passed. The table is in `ASSETS.md`.
- **Icarus cut by hand.** The della Bella is an etching with a hatched sky. BiRefNet treats every hatch line as foreground, so Icarus uses a hand-traced outline. At 36 px in the footer the outline is clean.
- **Hermes at night.** The dark bronze graded to a saturated mid-blue that would vanish on a blue ground. Hermes now has `gamma` 0.7, so he reads pale like the marble statues.

### Step 5: About, with the 3D Athena (v2.1 sections 3 and 6)

- **Ground.** About is `data-ground="neutral"`: paper by day, black by night. A neutral ground is now transparent, so the fixed contour field shows through it. Before, the section's solid background hid the field. Blue grounds will carry their own contour layer from step 6.
- **Composition.** Built like the reference poster:
  - The huge "About" sits behind Athena, with her helmet in front of the bowl of the "o".
  - She stands on the Ionic pedestal (capital and shaft).
  - The lead is set on a cobalt panel that overlaps her.
  - The four columns (Studying, Building, Contributing, Leading) sit around her, with chevrons pointing in.
  - The portrait is in a 250 px medallion, and the owl tetradrachm in a 132 px one.
  - Three vase silhouettes stand at the foot of the column.
  - Phones and tablets get one or two columns, with the statue under the title. The chevrons are hidden there, because the statue is no longer beside the text.
- **Hand-over from the hero.** The dive used to end on one blank screen of paper. About now starts 40svh earlier and rides over the closing veil, so the dive lands on the title and Athena. This applies only while the dive runs; with reduced motion or no JS the hero is one plain screen.
- **3D Athena.**
  - **Model.** The SMK cast of the Athena Giustiniani (see "Needs Chanitha"). `pnpm assets:3d` welds the 59 MB STL, decimates it with meshoptimizer, and writes `public/models/athena.glb` with quantised attributes and meshopt compression: 1,182,522 to 109,756 triangles, 0.66 MB.
  - **Look.** Plain marble with no texture: greyscale by day, pale blue-white by night. A key light from the upper left, a faint rim light, and a contact shadow baked once.
  - **Motion.** `frameloop="demand"`, so a frame is drawn only when the scroll or the pointer moves her. She turns 30 degrees over the section (from -16 to +14) and follows the pointer by 4 degrees.
  - **Loading.** The canvas mounts one screen before About and unmounts when About is more than 2.5 screens away (the one-canvas rule; the hero has no canvas now). The model is lazy-loaded with three.js in a separate chunk.
  - **Fallback.** The flat Athena from step 2 is a different statue (the Louvre Athena), so it could not hand over to this scan without a jump. The fallback is now a render of the scan itself, `athena-scan`, made by `scripts/render-3d-posters.mjs` from `/dev/statue` at the starting pose. The two cross-fade, and the canvas starts on the same pose and then eases into place.
  - **When the fallback stays.** On phones and tablets (no fine pointer, or narrower than 900 px), under reduced motion, without WebGL, or if the model takes longer than 9 s. There the flat Athena tilts a few degrees after the pointer, and her shadow shifts the other way.
  - The Louvre Athena (`athena`) is no longer on the page, only on `/dev/kit`.
- **Night pedestal and medallions.** The Night grade turns grey stone and dark metal into a saturated mid-blue, which clashed with the pale statue and sank into the cobalt medallions. At night the pedestal and the medallion art are lifted by a CSS filter (less saturation, more brightness). I also re-ran the artefacts through the current Night grade, because they still had the pre-2.1 cobalt. The clouds were already current.
- **Frame rate** (production build, 1440 × 900 at DPR 2, scripted scroll through About with the pointer moving; laptop iGPU, AMD Radeon, D3D11):

  | Pass | Day | Night | Notes |
  | --- | --- | --- | --- |
  | First pass | 57.4 fps | 59.5 fps | The 95th percentile frame was 16.8 ms. |
  | Second pass | 60 fps | 60 fps | No slow frames. |
  | Model blocked (flat only) | 60 fps | 60 fps | No slow frames. |

  There were no long tasks over 50 ms. The first pass has one or two dropped frames (up to about 120 ms by day). They come when new content scrolls in for the first time while the WebGL canvas is on screen: image uploads compete with the canvas. Giving the reveal elements their compositor layers in advance removed one of them. Turning off the contact shadow, lowering the DPR, switching the GPU preference and using a desynchronized canvas made no difference. Recheck this on a phone-class device in step 9.
- **Removed.** The fluted-glass portrait (`FlutedGlass.tsx`), the old two-column bio and the Origin CSS, as BRIEF-v2 section 6 asks.
- **Tests.** The Book a Call test now reloads the page between the hero and nav buttons, because the open popup covered the second button. The home test checks the current section ids, and the no-JS test checks the new About copy. The reduced-motion test still expects the v1 Achievements figures; it will be updated with step 6.
