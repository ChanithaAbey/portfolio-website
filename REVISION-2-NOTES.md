# Revision 2 notes

Decisions that `BRIEF-v2.md` does not cover, and the acceptance results (section 13).

## Needs Chanitha

- **Package installs.** After you approved installs, the brief's libraries are in: `three`, `@react-three/fiber`, `@react-three/drei` and `resend`. `@shadergradient/react` was removed again in revision 2.1. The two build-time packages refused earlier stay replaced, because the replacements already produce the shipped art:
  - `@imgly/background-removal-node` (statue cutouts): replaced by a custom segmentation in `scripts/process-images.ts` (colour model, GrabCut-style refinement, guided filter, hand-traced outlines where needed).
  - `potrace` (silhouettes): replaced by marching squares plus Douglas-Peucker and quadratic smoothing.

- **Labyrinth photos to come.** Each project has four print slots, and the other projects have four prints around their grid. Empty slots show a hatched blank print. To fill one, add an image to `cover`, `figures` or `EXTRA` in `content/projects.ts` (the first four go on the walls, banner first), or replace an `EmptyPrint` in `components/sections/Labyrinth.tsx` for the other projects.
- **Other projects: please check the lines.** I wrote the seven new one-line descriptions from what you sent (EcoLoop, CryoSync, Breast Cancer Detection, Enterprise Food Delivery App, TopGun Infinite, Flight Data Analysis and Visualisation, War Game). EcoLoop, CryoSync, the Food Delivery app, Flight Data and War Game have no link yet: send a repo or demo URL and it goes next to the line.

- **Contact form email.** The form opens the visitor's mail app until Resend is set up. To have it send directly: verify a sending domain in Resend, then set `RESEND_API_KEY` and `CONTACT_FROM` (steps in `README.md`, *Contact form email*).

- **"passionate" in the About lead.** `about.lead` in `content/profile.ts` says "passionate communities", and "passionate" is on the banned-word list. About is signed off, so I left it. Say if you want it changed (for example "of AI systems, communities and working robots").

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

### 3D scan licences (resolved)

You confirmed the licences of all three STL files in `assets-src/3d/`, so the SMK Athena stays in About and both Minotaur scans (Athens and Palazzo Massimo) are cleared for the labyrinth in step 7. The STL files are 35 to 59 MB, so they stay git-ignored. Only the converted GLBs are committed.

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
  - **Model.** The SMK cast of the Athena Giustiniani (licence confirmed; see "3D scan licences"). `pnpm assets:3d` welds the 59 MB STL, decimates it with meshoptimizer, and writes `public/models/athena.glb` with quantised attributes and meshopt compression: 1,182,522 to 109,756 triangles, 0.66 MB.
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
- **Tests.** The Book a Call test now reloads the page between the hero and nav buttons, because the open popup covered the second button. The home test checks the current section ids, and the no-JS test checks the new About copy.

### Step 6: Achievements, with Nike (v2.1 section 3)

- **Layout.** A pinned scene on a blue ground, with about one screen of scroll per achievement (nine in all). The text sits on the left and the prints on the right. The Winged Victory stands behind the split, cut off by the bottom of the frame. A nine-notch progress line runs down the far left. A faint Roman numeral and a laurel outline sit behind everything.
- **Hand-over between achievements.** The old text lifts away under a mask while the next one wipes in from below. The old prints rise out; the new ones slide up, turn and settle, with the back print travelling less than the front one. The Roman numeral cross-fades, and the ground drifts between cobalt and a paler tint on alternate steps. Across the whole scene Nike's wings grow and turn a little.
- **Wing edge.** The boundary with About is the feathered edge of a wing, with long primaries fanned on the left and rounded coverts along the rest, and it sweeps sideways as the boundary passes (BRIEF-v2 4.1). `scripts/make-wing-edge.mjs` writes it once as `public/images/wing-edge.svg` and the CSS uses it as a mask, so the page carries no path data. The contour field runs through the feathers, so there is no seam where the section starts.
- **Justified text.** You asked for justified text where it applies. All body copy set in `.t-book` (About columns, achievement bullets, and from now on every story and case-study paragraph) is justified with British hyphenation (`lang="en-GB"`, `hyphens: auto`). A justified column needs room: under about 30 em it opens wide word gaps, so the achievement bullets are 30 rem wide. Titles, meta lines, captions and buttons stay ragged.
- **Keyboard.** Every achievement stays in the tab order. Tabbing to a link in a step that is not on screen (the "Letter (PDF)" links) scrolls the scene to that step.
- **When it is a list.** On phones, under 900 px wide or 600 px tall, under reduced motion and without JS, the same markup is a plain list, with Nike at the head of the section and each achievement's prints below its text.
- **Frame rate** (production build, 1440 × 900 at DPR 2, scripted scroll through the whole pinned scene):

  | Pass | Day | Night |
  | --- | --- | --- |
  | First pass | 58.3 fps | 60 fps |
  | Second pass | 60 fps | 60 fps |

  The first Day pass had two slow frames (the worst was 183 ms), most likely prints decoding as they first arrive. I will recheck this in the step 9 performance pass.
- **Tests.** The reduced-motion test now checks that every achievement and print is visible, and ignores the fixed contour fields, which are backgrounds rather than pins. It no longer checks the marquee, which was removed in step 1. The no-JS test looks for Team CipherX in the achievement's meta line, since a print caption now mentions it too.
- **Your feedback after step 6.**
  - **Title spacing.** The "Achievements" title sits lower, clear of the nav, and the steps start lower with it.
  - **No rank numerals.** "121st", "#1" and "1st" are gone. Those steps lead with the award name as on the CV, with the description below. A long award name sets smaller and wider, so it stays within three or four lines, and a hyphenated word such as "24-Hour" never breaks. The figures that explain themselves stay: "22 / 1,600+" (OptiLearn), "7 A*" and "10".
  - **Photo order.** The prints no longer follow the achievement on screen. They run from the strongest photos to the quietest (`featPhotos` in `content/feats.ts`): the Cursor prize cheque, the IEEEXtreme Rank 1 trophy and the SEAMO stage come first, and the hall and portrait last. This also fixes three steps that had shown three photos of the same event. Tall photos go in the right-hand or front slot and print narrower, so no print hides another print's caption.

### Step 7: Projects, the labyrinth (v2.1 sections 3, 6 and 7)

- **The walk.** A pinned scene about eight screens long (820 svh of scroll) on a new dark `stone` ground. Two blue stone doors, carrying the Achievements ground and its contours, slide apart on a temple facade. The camera walks in, then turns five corners. Each corner opens onto a niche with a statue (the amphora, Hermes, the horse, Vulcan, the mask) and a torch. While it holds there, that project's cobalt panel stands in the middle, its screenshots pinned to the walls on either side. Then come the smaller builds carved on the walls, and at the end of the last corridor the Minotaur, who turns his head towards the camera as it closes in. A white flash hands over to the neutral ground before Experience.
- **One script.** `lib/labyrinth.ts` holds the plan (route, walls, niches, torches) and `frameAt(p)`, which turns scroll progress into everything on screen: camera, doors, title, panels, inscriptions, Minotaur and flash. The 3D scene (`components/three/LabyrinthScene.tsx`) and the HTML layers (`LabyrinthStage.tsx`) both read it, so they cannot drift apart. Each corner splits into a turn (25), a hold (60) and a walk (30); the camera already steps into the new corridor while it turns, so a wall corner never fills the view.
- **HTML over the canvas.** The panels, inscriptions and links are ordinary HTML over the canvas, so they stay sharp, selectable and readable by screen readers. Tabbing to a link in a panel that is not on screen scrolls the scene to its corner.
- **3D.** Instanced walls (97 panels in two draw calls, every seventh one carved "ΔΑΙΔΑΛΟΣ ΕΠΟΙΗΣΕΝ"), procedural marble textures (38 KB in all), the niche statues as cutout billboards, the two nearest torches carrying real lights, and fog that closes in once inside. Day is warm marble and night is cobalt. Outside the facade, the background is the page's own neutral ground.
- **The Minotaur** is the Athens torso (NAM 3867, Scan the World): 110,000 triangles, 0.63 MB, lit from below. The Palazzo Massimo scan was rejected under v2.1 section 7 (see `ASSETS.md`).
- **One canvas.** The canvas mounts when the scene is within a screen and is removed beyond two and a half, and it only draws when the scroll position changes.
- **Phones.** On a phone that can run it, a lighter scene: no niche statues, no antialiasing, at most 1.5x pixels and a wider lens. Every phone with WebGL gets the 3D scene, slow ones and Low Power Mode included: if frames keep arriving late while it plays, it lowers its own pixel ratio. Only a device without WebGL gets the 2D version (decided before first paint by the head script, or on the spot if WebGL fails).
- **Scrolling on phones.** The maze's stage and the page's fixed layers (contours, grain) are as tall as the screen with the browser's bars hidden (lvh), so nothing of the next section shows beneath them when Chrome or Safari slides its bars away. A project panel is never cut off: it grows to fit its text instead of scrolling inside itself. The contour copies behind each section run only while that section is near the screen, and the skills bands stay still on phones and tablets. The wall texture is a power of two tall, which keeps iPhone mipmaps free of coloured specks. On a repeat visit, the motion layer boots after the opening settles, not during the first scroll, and the maze's canvas mounts in a pause in the scrolling (five screens ahead at the latest).
- **2D version** (reduced motion, no WebGL, slow phones, no JS): the same markup, laid out as a corridor drawn in CSS perspective under the title. Below it the panels alternate sides with their prints, then the inscriptions as stone slabs and the Minotaur cutout over a glow. Every image loads; the old placeholder bug is gone with `ProjectImage.tsx`.
- **Order.** OptiLearn, OptiConvo, YarnOS, Medusa, QuantLib fix: strongest first (`content/projects.ts`).
- **Removed.** The workshop slabs (`Workshop.tsx`, `ProjectImage.tsx`, `effects/Spotlight.tsx`), the 2D meander labyrinth and the slab-fitting code in `MotionRoot.ts`. `SlabLink` is now `CaseLink`.
- **Frame rate** (production build, 1440 × 900 at DPR 2, scripted scroll through the whole pinned scene):

  | Pass | Day | Night |
  | --- | --- | --- |
  | First pass | 58.4 fps | 58.0 fps |
  | Second pass | 60 fps | 60 fps |

  The first measurement found a 330 ms stall as the Minotaur appeared. His light sat inside his hidden group, so the scene's light count changed and every material recompiled. The light now lives outside the group, and the scene compiles, uploads and draws everything once while still off screen. Three slow frames remain on a cold first pass (about 170, 70 and 300 ms, as the first panel, the inscriptions and the flash first paint). A trace puts them in Chrome's GPU process, compiling raster shaders for the HTML layers the first time it sees them. A fresh browser context that shares the GPU cache has none, so real visitors should meet them at most once. I will recheck them with the Achievements ones in step 9.
- **Tests.** The reduced-motion test checks that the five project panels are a static, visible list with no canvas. A new desktop test walks to each corner and checks that only that project's panel is on, and that focusing a link in an off-screen panel brings it on. The case-study transition test now focuses the link and presses Enter, because a click has to wait for the panel's corner to come round.

### Your feedback after step 7: the gate, the other projects, the daylight

This supersedes the step 7 notes above where they differ.

- **Less sensitive.** The scene is now 1180 svh of scroll instead of 820, so one wheel step moves the camera about two thirds as far. Each corner is a 35 svh turn, an 80 svh hold and a 40 svh walk (it was 25, 60 and 30). The scene also follows the scroll with about 0.1 s of easing, so a wheel step glides instead of jumping. A jump from far away, and a keyboard jump to a panel, still land at once.
- **The edge from Achievements.** Achievements' blue now ends on a black lintel carrying the Greek key, and the gate starts right under it. There is no strip of other ground between them, so the two blues meet across one clean black band.
- **The gate.** The doors are wood, painted the blue ground. Their grain is an engraving in the contour field's own line language (`scripts/make-door-grain.mjs`): three planks a leaf, with cathedral arches and knots. Across both doors: two framed panels, a rail carrying the Greek key, "Projects" in the display face, a medallion with the classical seven-circuit labyrinth of the Knossos coins, and a black tab reading "Enter the Labyrinth", like the reference's label tabs. Each leaf carries the whole face, so the title and the medallion split down the middle as the doors part. "Scroll to open" fades as they move.
- **Banners.** The -800 banners are each project's first print: OptiLearn (with your permission), OptiConvo and Medusa. OptiConvo also has the Cursor Colombo Buildathon pitch photo. YarnOS has no -800 banner in `public/images/projects/`, so its prints are unchanged.
- **Four prints a project.** Every project now has exactly four prints on the walls, two each side of its panel. Missing ones are empty placeholders.
- **Other projects.** "Smaller builds" is now "Other projects", a separate stop after the five featured ones. All twelve stand in the middle of the last corridor as a grid of three rows of four, over a dark backing so the light behind stays hidden. The last project's panel and prints are gone before the grid starts, with a short beat of empty corridor between them. The cards then arrive one after another behind a dark backing that turns solid first, and the stop takes 160 svh of scroll in all (230 at first; shortened on your later feedback). Four empty prints sit around the grid on wide screens (1240 px and up), and in a row under it in the 2D version. On a phone the grid is one column, and it rolls up while it holds.
- **The cheeky line.** The twelfth card, "This portfolio", is cobalt: "You are standing in it. Daedalus signed his walls, so: designed and built, every corridor, solely by Chanitha Abeygunawardena." The walls are carved "ΔΑΙΔΑΛΟΣ ΕΠΟΙΗΣΕΝ", Daedalus made it, so the card plays on that.
- **Food Delivery app.** Described as a Spring Boot REST API, with no mention of coursework, as you asked.
- **No Minotaur.** He is gone from the scene, the 2D version, the code and `public/models/` (0.63 MB less to download). The last corridor now runs straight out of the labyrinth. Once the other projects fade, the opening at its end glows white, with a bloom over the walls and light spilling onto the floor. The camera walks into it, the white fills the frame and settles to Experience's blue, and the contours come in, so the scene hands over to Experience on the same ground. Experience is always blue now (v2.1), with its contour field.
- **2D version.** The same order: gate title, panels with four prints each, the other projects grid with its row of prints, then light at the end of a dark corridor, fading into Experience's blue.
- **Tests.** The reduced-motion test now checks that the twelve other projects show in 2D. The labyrinth test also checks that all twelve are there, that focusing one of their links brings the grid on screen, and that the portfolio card carries your name.
- **Frame rate.** Not re-measured yet: the scene lost the Minotaur's 110,000 triangles and gained one plane, one sprite and one light, so it should be lighter. I will recheck it in the step 9 performance pass.

### Step 8: Experience, Skills, Contact and the footer

Your change to the brief: Experience is now a neutral ground, not blue. The order after Projects is Experience (neutral), Skills (neutral), then Contact and the footer (blue, one final scene).

**How frame rates were measured** (every table below): production build, 1440 x 900 at DPR 2, the CPU slowed 2x through Chrome DevTools, on this laptop's AMD integrated GPU (D3D11), scrolled about 12 px a frame through the section and its way in. A cold pass is the first sight in a fresh browser; a warm pass is the second. Screenshots of every section and transition, Day and Night, are in `review/step-8/` (git-ignored).

#### Experience: Apollo

- **Out of the labyrinth.** The labyrinth's way out is now Experience's own neutral ground (paper by day, obsidian by night) with the contour field. Both use the same fixed contour layer, so when the last frame of the labyrinth scrolls away and Experience comes up there is no seam at all, only the same paper. By day the white glare settles into paper, which is almost no change. At night the glare now dims through grey into obsidian over a longer stretch of the scroll; before, it cut from white to black.
- **Apollo arrives in the light.** As the section comes up he rises a little out of the glare and his sun grows behind his head. A soft white glare (pale blue at night) sits behind him and fades as he arrives.
- **The sun** is drawn in code (`components/poster/SunRays.tsx`): a cobalt medallion disc behind his head, fine rings and 32 engraved rays, straight and flame-like in turn. The line work takes the engraving ink (black by day, pale blue at night). It turns a third of a turn with the scroll across the section.
- **The scene.** As Achievements: pinned, the current role large on the left, a mask wipe between roles, a nine-notch progress line, Apollo on the right cut off by the frame. No photos. About three quarters of a screen of scroll per role (the brief's nine steps at a full screen each felt long). The roles are the nine steps in `content/experience.ts`, in the brief's order, with no "Show all".
- **Each role:** the logos in a row, the title in the display face, the organisation, the dates on a black label tab (cobalt at night), then the lines in the justified book face, with PR links in mono.
- **Logos** (`components/poster/Logo.tsx`): one colour by default (the ground's text colour, so obsidian by day and white by night) and full colour on hover. Wide marks (QuantLib) print at about 24 px tall, square and tall ones (Opti5, Lyceum) at 48 px, so they carry the same weight. Every organisation has a logo file, so no monogram shows.
- **Phones, reduced motion, no JS:** Apollo with his sun at the head of the section, then the roles as a plain list.
- **Frame rate:**

  | Pass | Day | Night |
  | --- | --- | --- |
  | Cold (first theme in a fresh browser) | 57.6 fps | 57.6 fps |
  | Cold (second theme) | 60 fps | 60 fps |
  | Warm | 60 fps | 60 fps |

  No long tasks. The cold pass has three slow frames (about 190, 140 and 67 ms) in whichever theme runs first in a new browser, and none in the second, so they are the browser's one-time GPU warm-up seen in steps 5 to 7, not this scene. I will look at warming them up front in step 9.

#### The band between Experience and Skills

- **What it is.** Piranesi's view of the Forum with the Temple of Saturn (the `temple-band` engraving) runs full-bleed between two heavy black rules (cobalt at night), and pans sideways as it passes. A black label tab hangs from its lower rule ("The Temple of Saturn, after Piranesi") with a key to two numbered dots on the engraving: the temple's portico and the Arch of Septimius Severus, as on the reference's theatre band. With Experience and Skills on the same ground, the heavy rules and the full-bleed engraving are what separate them.
- **Smoothness.** The panning layer is only as tall as the strip that shows; the engraving is cropped by the mask's size and position. A layer three times taller would have to be rasterised whole.

#### Skills: Hephaestus

- **Ground.** Neutral, as you asked, with the forge in it: the paper darkens a little towards the edges and a warm light rises from the bench (cobalt at night). Thorvaldsen's Vulcan stands on the left, cut off by the frame, with Cornelis Bos's engraved Forge of Vulcan faint behind the bench.
- **The bench is an anvil.** The five groups stand on one long black rule, which is the anvil's face; its horn and foot hang below the rule's right end. Each group is a short column: a plate rule, an uppercase heading and the skills as plain text with thin dots. On hover the plate heats up and the heading glows like hot metal (orange by day; pale blue with a cobalt glow at night).
- **Embers.** 34 sparks rise from the bench in CSS (transform and opacity only), and pause when Skills is off screen. Under reduced motion they stand still. Orange is the one warm colour on the page: I kept it to the sparks and the hover glow, where the brief asks for hot metal.
- **Certifications** are one quiet mono line each, under the bench.
- **Two things simplified for smoothness.** The first measurement had a 370 ms stall on first sight. A trace put it in the GPU process: one raster pass that took 390 ms the first time it met two things together, the forge engraving faded by a second mask inside its own, and embers each drawn with a gradient and a blurred glow. Now the forge's fade is baked into its own mask file (`node scripts/make-forge-soft.mjs` writes `public/images/art/forge-soft-ink.webp`, 110 KB), and each ember is a plain solid dot. The stall is gone, and the look is the same at the size they show.
- **Frame rate** (from the end of Experience through Skills):

  | Pass | Day | Night |
  | --- | --- | --- |
  | Cold (first theme in a fresh browser) | 59.1 fps | 59.1 fps |
  | Cold (second theme) | 59.4 fps | 59.4 fps |
  | Warm | 59.7 fps | 60 fps |

  No long tasks. The one slow frame left (50 ms, at the very end) comes from the old Contact section's calendar starting to load. I deal with it in Contact.

#### Contact: Hermes

- **The one big change of colour.** The blue ground of Contact (and the footer after it) is topped by a fringe of feathers, slanted like the overlapping plumes of a wing, with a few loose ones lifting off above it (`node scripts/make-feather-edge.mjs` writes `public/images/feather-edge.svg`, 30 KB). As the boundary comes up the fringe slides sideways, and ten sparks from the forge, sitting across the boundary, rise, go out and open into feathers as they climb. So the paper (or obsidian) gives way to blue through a band of feathers, not a straight line.
- **Hermes** (Giambologna's Mercury, pale blue-white on the blue) is large and tilted, and crosses the scene on a diagonal as you scroll, from low on the right to high on the left. The cutout ends at the hips, so he fades out before the cut. Eight loose feathers drift down across the section; they rest when Contact is off screen.
- **Layout.** The title, then the two columns: **Personal** (the Gmail address with a copy button, LinkedIn, GitHub, and "Download CV (PDF)" as a small link) and **Build something together** (chanitha@opti5labs.com and opti5labs.com; the heading does not name Opti5). Then the form on the left with Hermes's flight to its right, and the calendar below it at full width. At full width cal.com lays out its month and times side by side; in a half-width column it stacked them into one very tall strip.
- **The form** (`app/actions/contact.ts`, `components/sections/ContactForm.tsx`): name, email, a Personal / Projects toggle that shows the address each goes to, and the message. It is a server action, so it also works without JS. Errors sit under their fields and are tied to them; the first wrong field takes focus, otherwise the status line does. There is a hidden honeypot field, and a limit of three messages per visitor per ten minutes. With Resend set up it sends to the chosen address with the visitor's address as reply-to. Without the key it opens the visitor's own mail app with everything filled in, addressed to the right inbox. The steps for you are in `README.md` under *Contact form email*.
- **The calendar** is always open: the 30-minute event in month view, on a white sheet by day and a black one at night, with "Or book on cal.com/chanitha/30min" under it. cal.com's embed is heavy (a script and an iframe that takes seconds to boot), so the sheet holds ruled cells until the calendar is on screen and the scroll has paused; then it loads.
- **Decided:** the two parts of the desk carry black label tabs, "Send a message" and "Book a call", like the band's tab. They name parts of the section, they are not eyebrows over the title.
- **Reduced motion, no JS:** the fringe, the feathers and Hermes rest in place (Hermes tilted mid-flight); nothing moves.
- **Simplified for smoothness.** The first version ran at about 48 fps. Measuring the hand-over and the rest separately found three costs:
  - The sparks were scrubbed by GSAP, which restyled about 30 elements on every frame. They are now a CSS animation the compositor runs, started once as the boundary comes into view.
  - The drifting feathers' keyframes used CSS variables, which kept them on the main thread. They now use fixed keyframes, in two variants.
  - The fringe carried the contour field inside its mask, which had to be redrawn on every frame. It now has none (the lines stop at the feathers, which you cannot see at that size), and it slides with a transform instead of a moving mask.

  The calendar's large blurred shadow also cost a 67 ms frame the first time it was drawn. It is now a hard offset shadow, like a print laid on the page.
- **Frame rate** (from the end of Skills through Contact):

  | Pass | Day | Night |
  | --- | --- | --- |
  | Cold (first theme in a fresh browser) | 56.9 fps | 57.1 fps |
  | Cold (second theme) | 58.5 fps | 58.5 fps |
  | Warm | 59.7 fps | 60 fps |

  No long tasks in the scroll. The cold first-theme pass has one 50 ms frame where the form and the calendar first come into view. The second theme has none, so it is the same first-sight warm-up as in Experience. The calendar's own start-up is heavy, so it waits until you stop scrolling at it.

#### The footer: Icarus falling

- **One final scene.** Contact is the sky and the footer is the sea: the same cobalt family, the footer a shade deeper (`--cobalt-deep`), so the block stays cobalt and the white type keeps its contrast. As the footer comes in, a row of curling wave crests along its top edge rises over Contact (`node scripts/make-sea.mjs` writes `public/images/wave-edge.svg` and `sea-lines.svg`).
- **Icarus** (Stefano della Bella's etching) falls from the top of the footer, behind the links and past the wordmark, into the sea. He speeds up as he goes and turns from head-down to tumbling; five loose feathers lag behind him and drift apart. All of it is scrubbed to the scroll (transforms only).
  - He is pale blue-white on the cobalt, as the brief asks. The cutout carried patches of hatched sky with a hard edge, which read as a scrap of paper pasted on the blue. I first tried him as pale line work only (the etching's ink as the alpha), but at the size he shows he became a ghost. Instead the pale grade is kept and the cutout's edge is faded over a few per cent of its width (`node scripts/make-icarus-soft.mjs` writes `public/images/art/icarus-soft.webp`, 148 KB), so he reads as the figure, with a soft glow.
- **The sea.** The engraved coastline band, as before, then the water he falls into: solid under a row of smaller crests, so he goes under, with engraved lines on it, close at the horizon and wider apart nearer, broken like a burin's cut. As the scroll ends, three rings spread on the water where he went in.
- **The sun** is the engraved disc from Experience (`SunRays`), in pale lines with a cobalt disc, in the top left corner. It turns a little with the scroll. Decided: top left, not right, because on the right its rays crossed the email address and the clock.
- **Kept:** the links (with Book a Call going to the open calendar on the page), the email, the Colombo clock, the big wordmark and the credits.
- **Reduced motion, no JS, and the case studies** (where the motion layer does not run): Icarus hangs still, mid-fall and turned; the crests stand at full height; no rings.
- **Frame rate** (from the end of Contact to the end of the page):

  | Pass | Day | Night |
  | --- | --- | --- |
  | Cold (first theme in a fresh browser) | 60 fps | 59.4 fps |
  | Cold (second theme) | 59.7 fps | 60 fps |
  | Warm | 60 fps | 60 fps |

  No long tasks, no frames over 34 ms.

#### The calendar's start-up

cal.com's calendar is the heaviest thing on the page, and it is third-party: about a second of its own script, then one large first raster on the GPU (about 0.5 to 0.6 s on this profile, the CPU slowed 2x). It never starts during a scroll: it loads only once the calendar is on screen and the scroll has paused, and it now draws under its cover of ruled cells at full size, so it no longer shifts the page when it appears. So the cost lands while the visitor is stopped at the calendar. If they scroll on in the half second after it starts, that scroll can catch one long frame. The footer figures above leave it out, so they measure the footer itself.

Two things about measuring it:
- Playwright's Chromium turns off site isolation, so its runs put cal.com's script on the page's own thread, with long tasks of up to 1 s. In Chrome as shipped, a cross-site iframe like app.cal.com runs in its own process, and with site isolation on, the page's thread had no long tasks at all. I measured Contact and the footer both ways and record the site-isolated figures.
- What remains is that first raster on the shared GPU, which this page cannot make smaller without making the calendar smaller.

### Your feedback after step 8: the doors, torches, the other projects

- **The doors** stand on the neutral ground now: white paper by day, obsidian at night, with the line work, the rail and the title in the ground's ink. At night the medallion and the tab are cobalt, so they do not vanish into the black.
- **Wall torches.** Seven iron torches along the corridors: one per run, two in the long final run, on alternating sides, never on a side that opens into a turning. Each has a back plate, an arm, a cup and a flame that flickers while you scroll, warm orange by day and pale blue at night. The flame's colours are drawn into it, so it reads against the bright Day marble as well as in the dark. They add no lights of their own: the two torches nearest the camera, wall or niche, carry the real lights, as before. A first version lit the wall too hard (a white disc behind the flame), so their light is softer and set a little out from the wall.
- **The other projects arrive like a featured project.** They are one layer that slides in from the side, holds (the grid rolls up if it is taller than the screen), then grows and fades as you walk past. Before, each card moved on its own. That was one cause of the lag; the bigger one was below.
- **Why the labyrinth lagged, and the fix.** The stage set its moving values as CSS custom properties on large elements, and a custom property is inherited by default: changing one restyles everything inside the element, on every frame. The values are now set only on the element that uses them, and registered as non-inheriting (`@property` in `globals.css`). The doors had the same fault. Each leaf is now an outer box that only moves and an inner box that carries the neutral ground and the drawing, because restyling a box that sets a ground means resolving every token again.
- **The half-second stall when a panel first appears.** The compositor does not prepare a layer at opacity 0, so each panel used to be rasterised on the frame it first showed. Each panel, and the other projects, now sits at an invisible opacity (0.002) just before it arrives, so it is ready in time. While the dark veil still covers the doorway, the furniture inside the labyrinth is not drawn.
- **Frame rate** (1440 x 900 at DPR 2, CPU slowed 2x):

  | Stretch | Before | Day | Night |
  | --- | --- | --- | --- |
  | The doors opening (warm) | 16 fps | 59.4 fps | 59.4 fps |
  | The other projects (warm) | 15 to 18 fps | 59.7 fps | 60 fps |
  | The whole labyrinth (warm) | | 59.9 fps | 60 fps |
  | The whole labyrinth (cold, first theme in a fresh browser) | | 55.1 fps | 59.4 fps |

  The cold Day pass still has one long frame when the first panel appears: the GPU compiles its drawing shaders the first time it meets them. Playwright starts every run with an empty shader cache. A browser keeps that cache on disk, so a visitor meets it once, and the second theme in the same browser does not meet it at all.

### Your feedback: a calmer footer

- **The footer** follows the reference Chanitha sent:
  - A cobalt block holds the wordmark, the email and the Colombo clock, and the LinkedIn and GitHub buttons.
  - Three columns of links (Explore, Elsewhere, Write), and "Book a Call" where the reference keeps its newsletter, opening the calendar on the page.
  - A line of fine print, with the image credits as a pop-up.
  - Along the foot, the coastline engraving is printed in cobalt on cream, pale on the night sky at night. It is the land and sea under the hero's sky.
  - Icarus is small and still in it, headlong over the water. He is printed in the same ink on a paper knockout of his own shape, so the water's lines do not run through him (`node scripts/make-icarus-ink.mjs`).
  - Nothing moves, so `footer-motion.ts`, the wave crests, the sun and the splash are gone.
  - Decided: the wordmark is the reference's size, not the big one the brief asked to keep, because the reference is what Chanitha asked for.
- **Frame rate** from the end of Skills to the end of the page (calendar hidden, as before): 58.7 fps warm in Day and Night, no long tasks.

### Your feedback: a calmer Contact

- **Contact** is on the neutral ground now (white paper by day, obsidian at night). Nothing moves, and a Greek key marks where it starts under Skills.
- **One grid.** The first try still felt scattered: the title, the addresses, the form and Hermes each sat on a different alignment, under five display headings. Now there are two parts:
  - The header holds only the title, with Hermes standing still on the rule to its right, faded at the hips.
  - Below it are three rows ruled off from each other, each with its name in a narrow left column and its content on the right: Addresses, Send a message, Book a call.
  - The two sets of addresses are equal cards side by side, each with a small label, the email with its copy button, and its links on one line.
  - The calendar's column is about 960 px wide at full desktop width, wide enough for cal.com to keep the month and the times side by side.
- The feather fringe, the sparks, the drifting feathers and `contact-motion.ts` are gone.
- **Frame rate** through Contact (calendar hidden, as before): 58.8 fps warm by day, 59.1 at night, no long tasks.

### Your feedback: statues with a meaning, and one pace through the labyrinth

- **Five statues, five myths.** The niches held whatever was to hand (an amphora, Mercury again, a horse, Vulcan again, a comic mask). Now each niche holds a statue that tells its own myth, in the order you meet them:
  1. **Ariadne** asleep: the thread that brought Theseus out of the labyrinth.
  2. **Heracles** in the lion skin: the twelve labours.
  3. **Canova's Orpheus**, a hand over his eyes: he turned back at the edge of the light and lost Eurydice. He is Apollo's son.
  4. **Canova's Head of Medusa**, straight before the Medusa project.
  5. **Canova's Daedalus and Icarus**: the man who built the labyrinth and his son, who flew out of it. Icarus falls into the sea in the footer.
- A first set had Hermes and Athena in the second and third niches. With Medusa, that made three of the five about Perseus, so Chanitha asked for other myths.
- **Cut cleanly.** Each statue is a BiRefNet matte, checked in Day and Night. Two needed more:
  - The metal rod holding up the Medusa is cut away by a new `cutPoly` on matte picks.
  - The Canova group and the Heracles are cropped above the waist, under section 7. Orpheus is covered by the skin at his hips. Rodin's Orpheus and Eurydice (The Met) was the first choice for Orpheus, but it fails section 7.
  - Ariadne has no baked contact shadow, so they stand on the podium instead of floating above it.
  - All five are public domain or CC0 (listed in ASSETS.md and the image credits).
- **Night inside, in both themes.** By day the labyrinth was lit amber, which sat oddly against the site's cobalt. A cool blue-white Day was tried first; Chanitha preferred the Night lighting for both. So the inside (walls, floor, torches, niches and statues) always uses the Night look, and the page's theme dresses only the outside:
  - By day the facade, its two columns and the forecourt are white marble, as white as the doors in front of them. Under the sky light alone the marble's baked shading read grey, so by day these give off some of their own texture. The floor is split at the facade line so the forecourt can be white while the floor inside is blue.
  - The sky light turns from the page's light outside to the labyrinth's as the camera crosses the threshold, so there is no jump at the door.
  - **The project panels** are on the neutral ground now, white paper by day and obsidian at night, instead of cobalt, which had blended into the blue corridors.
- **A stray column after a theme switch (fixed).** The columns, walls and torch brackets are drawn in batches. A theme switch gives a batch new stone, which rebuilds it, but the code that places each piece did not run again, so every column stood at the scene's origin, in the middle of the first corridor. It showed once the entrance columns had their own white Day stone. Each batch is now placed again whenever it is rebuilt.
- **No carving on the walls.** The Greek "ΔΑΙΔΑΛΟΣ ΕΠΟΙΗΣΕΝ" (Daedalus made it) cut into one wall in seven is gone, with its texture, so the only lettering in the labyrinth is on the podiums.
- **Engraved podiums.** Each statue stands on a podium with a moulded foot and cap. Its myth is cut lightly into the front: the name in capitals over a short rule, then two to four sentences. The lettering is drawn with a pale edge under a shaded one, so it reads as incised stone, and it uses the site's display and book faces.
- **One pace.** Before, a project held for 80vh while the camera crept half a metre. Then the next corner and corridor (75vh) rushed by at up to 60 times that speed, so a fast flick in a project threw you past the statue and the corner. Now:
  - The camera follows the corridors' centre line with each corner rounded into a quarter circle.
  - Scroll pays for movement: 8vh a metre walked, and a turn costs as much as 2.5 m more per radian.
  - So the view moves about the same amount per scroll everywhere: 0.14 a vh on the straights, 0.09 to 0.16 round the corners.
  - The speed changes gently only where a straight meets a corner.
  - Each project is on screen for most of the corridor after its corner. It is left behind about 2 m before the next niche, so you see the statue and its inscription on the way to the turn.
  - The whole scene is slightly shorter (1150vh, was 1180vh).
- **Frame rate** (1440 x 900, scrolling at about 1000 px a second through the five corners): 56.5 to 60 fps.
  - There is one long frame (about 300 ms) the first time you reach the end of the last project. That is where the other projects' grid is first rasterised.
  - It is the same pre-warm point as before, and it is gone on a second pass.

### Your feedback: Experience is in place when you come out into the light, and the reveal is locked

- **Before:** the scene ended in light, the pin let go, and then Experience scrolled up from below, so there was a screen of bare ground before it. A first fix drew Experience up under the scene's last screen, but it still slid the last few centimetres while the scene faded, and the page could stop half-faded with Experience washed out.
- **The hand-over:** the scene now ends with 40vh of scroll in which nothing moves. It stands in the settled daylight while the whole stage fades away.
  - Experience is drawn up under that, and on large screens its own pin holds it still at the top of the window from before the fade begins. So it is revealed exactly where it rests, and nothing moves while it appears.
  - Apollo's rise and the sun's glare finish out of sight, before the fade, and the roles begin only once the scene has gone.
- **Locked, both ways:** the page never rests part-way through the fade.
  - A wheel that reaches it is taken over. The page glides to the fade's edge if it is short of it, then crosses in 1.4 s: on to Experience going down, back into the light going up. Experience takes about 1.1 s from first showing to fully there, however fast the visitor arrived.
  - Wheel input is ignored only during the crossing, while the page is moving, so Apollo's sun keeps turning. Once you have arrived, scroll is never ignored. (A stall that held the wheel after arriving was tried. It paused the sun, so it was replaced.)
  - Visitors leave the maze scrolling fast, and before this they went straight past Co-Founder. So it holds for 90svh of scroll after the crossing, then its own share of a step, before the roles start to turn over: about 1.3 screens in all.
  - A nav jump that starts during a crossing takes over from it.
  - A keyboard or scrollbar scroll that stops inside it is finished the same way.
  - The nav's Experience link lands where the fade has ended.
- **Day and night:** both themes share the same timing.
- **Clicks:** once the scene has faded, clicks reach Experience. It is not hidden as well, because showing it again cost one long frame (about 550 ms) on the way back.
- **Where the rules live:** the labyrinth's own ground stops short of its end, so the page shows through. That rule is in globals.css, not sections.css, because the ground colours are set outside the components layer.
- **Smaller screens:** on screens too small for Experience's pin (under 900 by 600), Experience comes up into place during the fade instead of waiting under it, but the fade still always completes. Under reduced motion, or with the flat fallback, nothing changes: there is no pin, and Experience follows the list of projects.
- **Frame rate** (1440 x 900, on the GPU, crossing down and back up twice): 60 fps throughout in Day and Night.

### Your feedback: the bands, and Skills on blue

- **The band before Skills:** the numbered dots (1 and 2) and their key are gone. Only the name tab, "The Temple of Saturn, after Piranesi", remains.
- **A second band, before Contact.** Chanitha liked the band between Experience and Skills, so the same design now heads Contact, in place of the Greek key there.
  - It shows Piranesi's Colosseum from above, from the same set of Roman views as the Temple of Saturn (The Met 360270, public domain).
  - It pans sideways as it passes, like the first.
  - Both bands now come from one component, `components/poster/Panorama.tsx`.
- **Skills on a full blue ground.** The Temple of Saturn band still sits on the paper. Below it, the forge is blue.
  - Vulcan, the faint smithy and the anvil stay. The sparks and the light at the anvil are pale, not orange, on the blue.
  - **The skills are a grid of plates:** three over two on wide screens, each group's skills as small labels. A plate's top edge still heats up on hover.
  - **Certifications** have their own heading and a grid of white cards. Each card shows the issuer's logo in colour, the course, the issuer and the year.
- **The issuers' logos** come from Wikimedia Commons, where all six are public domain: Google, Microsoft, the University of Pennsylvania, Vanderbilt, Duke and Johns Hopkins. BCS uses the logo already on the site. All are listed in `public/images/logos/SOURCES.md`. The certification list now carries the issuer, course and logo, and the CV still prints the full line.
- **A flaky accessibility check.** Under heavy parallel load, the accessibility check sometimes catches the nav's Day/Night and Sound labels mid-fade and reports their contrast. It happens on every page, /cv included, so it is not from this change. Each page passes on its own.

### Your feedback: Skills, second pass

- **No engraving behind the grid.** Bos's smithy, faint behind the plates, did not sit well with them and is gone. The sparks stay.
- **The space beside the title, redone.**
  - **Layout:** the title sits top left with the plates under it, two across, Infrastructure spanning both.
  - **Vulcan alone** stands beside them, the full height, on his own.
  - **Two tries dropped:** a scattered group and then a monument with a column, a medallion holding a Hephaestus jug, and silhouettes from that jug. Chanitha preferred the statue alone, so the jug and its silhouettes are no longer in the assets.
  - **Smaller screens:** he stands under the title.
- **The anvil above the certifications is gone.** "Certifications" is now a display title in Ruigslay, like the section titles.
- **Certifications are a stacked list** on one white sheet. Each row shows the issuer's logo in black, the course, the issuer and the year, each centred. On phones they stack, centred.
  - Microsoft and Penn now use their full lockups, with the names written out: the squares with "Microsoft", and "Penn" over "University of Pennsylvania" (both Wikimedia Commons, public domain).
- **New certification:** English Communication Skills for IT, from IIT, with the IIT logo. Its year is not known yet, so it shows without one, on the CV as well.
- **The flaky accessibility check** (the nav's Day/Night and Sound labels) has failed more often in full parallel runs this round. It cannot be reproduced on its own, and it also fails on /cv and the case study. The labels are a mid grey on the nav's see-through paper, so their contrast depends on what is behind the nav at the moment of the check.

### Your feedback: the certifications list and a cleaner Vulcan

- **Certifications show the course and the awarding body only.** The years are gone from Skills (the CV keeps them). BCS reads "BCS, The Chartered Institute for IT".
- **An even grid.** Every row is the same height, and all the rows share one grid (`subgrid`).
  - The logos, the courses and the awarding bodies each sit in a column as wide as its longest entry.
  - The space left over is split evenly between the columns, so they spread across the whole sheet and the sheet has no empty corner.
  - All the text is left-aligned, so each column keeps one clean edge down the list.
  - On phones the logo sits above the course and body.
- **A cleaner Vulcan.** The model's matte kept the figure but only scraps of his props: a stub of the anvil block by the hammer, half of the base, and a pale smudge under one foot.
  - Now the figure's matte is joined by a colour key against the gallery's flat maroon wall, which keeps the anvil block and the two-step base whole.
  - Two flat faces in deep shadow are filled as the rectangles they are.
  - The beige gallery pedestal is cut away.
  - He now stands complete on his base, so he no longer fades out at the feet.

### Your feedback: Contact, redone after a reference

- **The layout follows Chanitha's reference:** a large title on the left, the form on the right, the ways in along the foot. There are no odd gaps: the title is set to hold its column against the form.
- **The title:** "Let's get in touch" over three lines in Ruigslay, the middle line set in. The heading reads as words to a screen reader.
- **Hermes, as a roundel.** In place of the Hermes statue, which was not working, the title is marked by a gold roundel with his head and caduceus (The Met 255480, public domain). Like the reference's disc, it sits beside "Let's" with a thin arc hanging under it.
- **The form:** underlined fields, with small mono labels.
  - **Inbox:** two choices side by side, Personal and Opti5 Labs, each showing its address. It is the same choice as before (it decides which address receives the message), relabelled.
  - **Send:** a round arrow at the right, with the status line beside it.
- **Along the foot,** five equal cells between hairlines: LinkedIn, GitHub, CV (the PDF download), Opti5 Labs and Book a call. On phones they sit two by two.
- **No calendar on the page.** The cal.com calendar was always open on the page. Now Book a call (in Contact, the hero, the nav and the footer) opens the booking popup on top of the page. The footer's "Open the calendar" opens it too, and without JS every one of them links to cal.com.
  - The inline calendar's components are gone, and so are the copy-email buttons.
- **Tests:** the calendar test now checks that no calendar is on the page and that Contact's Book a call opens the popup in place. The no-JS test looks for the new heading.

### Your feedback: Contact in the site's own style, phone numbers, and privacy

- **Contact is built like the sections before it.** The reference-style version did not sit with the rest of the site, so it now follows Skills:
  - **The title:** "Contact" top left, like every section title.
  - **Hermes:** a marble head of a bearded Hermes from a herm (The Met 255016, public domain) stands on the Ionic column, the full height of the right side, as Vulcan does beside Skills. The roundel of the last version is gone from the assets.
  - **The two ways to write:** under black label tabs (the reference's "Partes del teatro"). Personal shows the email and phone number (+94 76 154 6974, as on the CV); Opti5 Labs shows its email and site.
  - **The form:** on a white sheet like the certifications list. It is always paper and ink, by day and by night.
  - **Along the foot:** the five ways in. Book a call is the cobalt cell, and it opens the cal.com popup.
  - **Smaller screens:** Hermes stands under the title, smaller.
- **Phone numbers.** The form has an optional phone field, checked only for the usual characters, which is passed on with the message. Chanitha's own number is shown under Personal.
- **The inbox** is now a plain select beside the phone field, listing both addresses.
- **Privacy.** A privacy notice at /privacy, written for Sri Lanka's Personal Data Protection Act, No. 9 of 2022, and for the GDPR and UK GDPR where they apply. It says only what the site does:
  - Who is responsible, and how to reach them.
  - What the contact form sends and why: the legal basis, delivery by Resend to the chosen inbox, nothing stored on the site, and the IP address held in memory for ten minutes against spam.
  - cal.com, which loads only on click.
  - Vercel's cookieless visit counts and hosting logs.
  - The four settings kept in the browser, by name (no cookies are set).
  - The services involved and transfers abroad, how long data is kept, and the rights to access, correct, delete, withdraw consent and complain (to the Data Protection Authority of Sri Lanka, or a local authority).
  - Security, children, and the date it was last changed.
- **Where it is linked:** the form has a line on what the details are used for, with a link to the notice. The footer's legal row has "Privacy notice", "Cookies and storage" and "Your data rights". The page is in the sitemap, and a test checks it and its links.
- **Not legal advice.** The notice is written from what the code does. It is worth a read by someone qualified before launch, and the date in app/privacy/page.tsx should change whenever the notice does.

### Your feedback: a better inbox dropdown

- **The problem:** a browser draws its own list for a select (system blue, plain type), and it cannot be styled.
- **The fix:** once the page runs, the inbox is a select-only combobox in the site's style (`components/sections/InboxSelect.tsx`).
  - **The field** shows the chosen inbox's name over its address, with a chevron that turns when it opens.
  - **The list** opens under it on a white card with an ink border: both inboxes, name over address. The one under the pointer or the keys has a pale cobalt wash and a bar, and the chosen one is ticked in cobalt.
- **Keys and screen readers:** it follows the WAI-ARIA pattern. Arrow keys, Home and End move; Enter or Space chooses; Escape closes; a letter jumps to an inbox; Tab chooses and moves on. The focus stays on the field, and a screen reader hears the options.
- **Without JS** it is the plain select, so the form still works. The choice is posted as "to" either way.
- **Alignment:** the fields in a row now line up on their rules, as the inbox is two lines tall.
- **A test** opens the list from the keyboard, chooses Opti5 Labs, and checks the value the form posts.

### Your feedback: the Opti5 Labs inbox, the cursor, the scrollbar and the patrons

- **The Opti5 Labs inbox could not be chosen with the mouse (fixed).** Inputs and textareas sit at z-index 95, above the grain (globals.css), so the message box lay over the open list and took the click. The list now sits one higher. The dropdown test now chooses with the mouse as well as the keys.
- **The cursor** (components/cursor/Cursor.tsx).
  - **The system cursor is hidden** while the site's cursor runs: a fine pointer, with motion allowed. The cal.com popup's own frame keeps its cursor.
  - **The site's cursor** is a dot that follows the pointer exactly and a ring that trails it a little.
  - Over anything that can be pressed, the ring opens out. Over an element with a label (Book a call, the case links), it fills and shows the label. Over a text field it becomes a caret. A press makes the ring give.
  - It is cobalt on paper and white on the blue and dark grounds, and stays cobalt over the white sheets.
- **A new scrollbar** (components/effects/SectionRail.tsx).
  - **The system scrollbar is hidden** only while the new one runs, so without JS the page keeps its own.
  - **The new one** is a hairline track at the right edge with a slim thumb, which widens on hover. Drag the thumb, or press the track to jump. Small ticks mark where each section starts.
  - It is cobalt and ink on paper, white on blue and dark grounds. Keys, wheel and touch scroll as before. It shows on pointer devices only.
- **The patrons.** A small line set vertically in the bottom right corner names the patron of the section on screen. It fades in when the section changes:
  - "The open sky above it all belongs to Zeus"
  - "The story is kept by Athena, goddess of wisdom"
  - "Every win crowned by Nike, goddess of victory"
  - "Each build walked through the labyrinth of Daedalus, the first engineer"
  - "Every role lit by Apollo, god of the sun"
  - "Every skill forged by Hephaestus, god of the smiths"
  - "Messages handled directly by Hermes himself"
  - "Signed off by Icarus, still falling towards the sea"
  - The lines live in content/patrons.ts. It is one fixed line, not one per section, so it also works through the pinned scenes. It takes the ground's colour, and is hidden on phones.

### Your feedback: the arrow cursor, and the patrons reworked

- **The cursor is Chanitha's reference, copied as given** (components/cursor/CustomCursor.tsx, the CSS at the end of globals.css).
  - **The arrow:** black with a white outline. It follows the pointer 1:1, a frame at a time, and tilts with vertical movement (at most 18 degrees).
  - **The system cursor** is hidden only while it is active.
  - **Where it runs:** a mouse on a fine, hover-capable pointer only. Touch, pen and reduced motion keep the system cursor.
  - **Replaced:** it replaces the dot and ring cursor. The data-cursor labels some links still carry are now unused and harmless.
- **Two additions to the reference,** each marked in the code:
  - **Leaving the window:** browsers fire pointerleave on the document, not on window, so the arrow did not hide when the pointer left the page. It listens on the document too.
  - **The cal.com popup** sits at the highest z-index there is, which the cursor can only tie, and a tie goes to the popup, which comes later in the page. So while the popup is open the system cursor comes back and the arrow steps aside. Otherwise the backdrop would have had no cursor at all.
- **The patrons.**
  - **The right caption:** the line came from the first section whose box held the middle of the screen. Experience is drawn up under the labyrinth's last screen, so the Projects line stayed at the start of Experience. It now comes from what is actually on top there, and Apollo's line arrives as the labyrinth fades.
  - **Never lost on the ground:** the line now sits on a small black tab, white type on near black like the site's label tabs, so it reads on paper, blue, stone and engravings alike.
  - **Lengths:** the lines are now all 40 to 47 characters. Daedalus: "Every build mapped through the maze of Daedalus". Hephaestus: "Every skill forged at the anvil of Hephaestus". Icarus: "Signed off by Icarus, falling towards the sea".

### Your feedback: quieter patrons, the cursor in the site's colours, and smoother

- **The patrons are quieter.** They are smaller (9 px) and off the black tab: ink on light grounds and white on dark ones, at half strength, with a faint halo of the opposite tone so they still read over statues and engravings.
  - **The tone** comes from the colour actually behind the line: the first solid background under it, by its brightness. Where an image or the 3D scene is on top, it goes by the ground instead (blue and stone dark, paper light), since what lies under them is hidden.
  - **The hero has no line now.**
- **The cursor, in the site's colours.** The same reference arrow and behaviour, now a cobalt arrow with the white outline and a hard offset shadow like the printed plates, in place of black with a soft blur.
- **Smoother.**
  - **The cursor:** the reference wrote three custom properties to <html> on every frame. Custom properties are inherited, so each frame restyled the whole page. The arrow now moves its own element, one transform a frame, on its own layer. The active flag is set once, not on every move. The lean eases towards the movement and back upright at rest, instead of jumping from frame to frame.
  - **The rest of the page:** the hero's parallax layers, the About statue's tilt and the 3D Athena all answered every pointer move, even far off screen. They now listen only while their section is on screen.
  - **Measured** over the Skills plates (300 fast moves): frames at 16.7 ms, 95th percentile 16.8. Layout went from 345 passes to 1. The cursor adds about half a millisecond of style work a frame, over the sparks' own animation.

### Your feedback: no "god" or "goddess" in the patrons, and Zeus over the hero once scrolling

- **The lines name the figure only.** Athena: "The story is kept by Athena in all her wisdom". Nike: "Every win crowned by the blessings of Nike". Apollo: "Every role lit by the rising sun of Apollo". The others already named no title.
- **The hero has its line again, once the visitor scrolls:** "The open sky above it all belongs to Zeus". At the very top of the page the corner stays clear; the line comes in on the first scroll and fades out again (half a second, sinking slightly, the reverse of its entrance) if the page returns to the top.

### Your feedback: the nav, the hero's buttons, the waves, a shorter dwell, and a tighter privacy notice

- **The nav, rebuilt as one bar in three parts.**
  - **Left:** the wordmark.
  - **Centre:** all six sections (Skills added), numbered I to VI like a plate's index. A hairline draws under a section on hover, and the section on screen carries the sparkle under its name. The sparkle sits outside the text flow, so nothing shifts.
  - **Right:** a hairline-ruled plate. It holds a "Story / Quick look" switch (links to the home page and to the one-page CV at /cv, the current one marked) and two square keys for Day/Night and sound, which show a sun or moon and the speaker's state. Then Download CV, now the primary button. Book a Call is gone from the nav.
  - **Smaller screens:** below 1280 px the plate moves into the menu, and below 1024 px the sections do too. The bar is a little taller (72 px) and more solid, so text behind it no longer shows through.
  - **Contrast:** the inactive switch labels are darker, so they pass the contrast check on every ground. This also cures the intermittent accessibility test failure.
- **The hero:** Download CV first, View LinkedIn second (opens in a new tab). Book a Call now lives in Contact and the footer only.
- **Less blank paper after the clouds.** About is drawn a further 22svh (at most 200 px) up under the hero's closing cloud bank. The title now rises straight out of it.
- **Waves, not bumps.** The feathered wing edge above Achievements is replaced by a row of breaking waves in the classical manner (scripts/make-wave-edge.mjs).
  - **The shape:** a long back slope, a crest that curls over and hooks under itself, and a hollow beneath the lip.
  - **The motion:** as you scroll, the sea rises and rolls to the right, the way the crests break. The old wing mask and its script are deleted.
- **Experience:** the dwell on Co-Founder before the roles turn over is halved (90svh to 45svh).
- **The footer:** only the privacy notice link remains in the legal line. The small Icarus over the engraved landscape is removed, with his image files, masks, scripts and credit.
- **The privacy notice, rewritten** to be shorter and more formal, and to commit to nothing beyond the law.
  - **Structure:** a two-line summary, then nine numbered sections.
  - **What it says:** what is collected; the purposes and lawful bases (legitimate interests, steps at your request, legal obligations and legal claims); cookies and storage; sharing and transfers; retention; security; your rights; other sites, children and changes.
  - **Protections:** sensitive data should not be sent through the form. Data may be kept where the law requires or for legal claims. No transmission is fully secure. Rights apply subject to the law's conditions; requests may need identity checks, are answered within the legal time limit, and may be refused where the law allows. Third-party sites are not my responsibility. The notice creates no contractual rights.

### Your feedback: About with the clouds, smaller rolling waves, cleaner bands, a one-screen footer with a dedication, and a full-width nav

- **About comes in with the clouds.** While the dive runs, About's whole stage (title, Athena, the panel and the medallions) is held just under the foot of the rising cloud bank (hero-motion.ts, through the `translate` property). It never runs ahead over the engraving of Icarus. Once the clouds lead, it scrolls on as laid out, now drawn up a further 38svh (at most 340 px), so the title sits right at the clouds' foot as the stage releases.
- **The waves are smaller and roll with the scroll.** The art is now a seamless tile, repeated along the edge. Each wave is about as wide as the edge is tall: 60 to 110 px, down from 110 to 230 px. The sea rises as it arrives and keeps rolling to the right, in step with the scroll, for as long as the edge is on screen.
- **About:** the three black vase figures at the foot of Athena's column are gone (and the kitharode's credit with them).
- **The bands** (Temple of Saturn, Colosseum): the thin outer rules now run edge to edge, and the caption tabs are removed.
- **The footer is one screen tall.** The landscape takes up whatever height the blue block leaves, so the page ends just as the blue reaches the top of the screen. It closes with a dedication, on a paper label in the engraving's ink: "This site is themed around Greek mythology, a childhood love that began with Rick Riordan's Percy Jackson books. It is dedicated, with thanks, to my late grandfather, who inspired my love of reading and problem solving."
- **The nav** drops the numerals and runs the full width of the window: the wordmark in the left corner, the tools and Download CV in the right, and the sections centred on the page between them.
- **Lint:** the two effect state updates in the contact form and the inbox picker are marked as intended, so `eslint .` is clean.

### Your feedback: the dedication's wording, the footer's legal line, and less paper above the waves

- **The dedication** now reads: "This site is themed around Greek mythology, a childhood love that began with Rick Riordan's Percy Jackson books. It is dedicated to my late grandfather, who inspired my love of reading and problem solving." with "Thank You Seeya" on its own last line.
- **The footer's legal line** starts with "Built by Chanitha in Next.js", then the privacy notice.
- **About to Achievements:** About keeps no paper below Athena's column on large screens (it was 160 px; 40 px on phones), so the column's faded foot runs down into the waves. From the last text to the crests is now under 100 px, down from about 240.

### Your feedback: a little more air between the clouds and About

- About's title now keeps 200 px of clear paper below the foot of the cloud bank, both while it rides up with the clouds (`CLOUD_GAP` in hero-motion.ts) and where it settles (About is drawn up 200 px less, in hero.css).

### Step 9: sound, music, and the full-page pass

- **Music.** The bed is the Seikilos epitaph, the oldest complete song, from a 1st-century tombstone. The melody is public domain (the transcription on Wikimedia Commons). It is set a fourth lower, for a lyre over a quiet drone, three times across 96 seconds, and this setting is CC0. `pnpm assets:music` writes `public/audio/lyre-bed.m4a` (AAC, about 1.5 MB, so it decodes in every current browser). It loads only after sound is switched on, loops with a 5 second crossfade, and ducks under the one-shot cues. Recordings of people playing it are not free to reuse, so this is our own setting of the notes, not a Musopen or archive recording. To swap it, replace the file and the `lyre-bed` line in `content/credits.json`.
- **Cues, matched to the page as it is now.** Wind while the hero is on screen. A stone grind as the labyrinth is entered (not when scrolling back up out of it). A low horn once the doors have fully opened, at the start of the first corridor. A warm hum through Experience. A few embers while Skills is on screen. Two soft wing beats as Contact arrives, since Hermes stands still. One quiet splash as the footer arrives, over the engraved sea. Nothing flaps or splashes on a loop.
- **Between scenes.** The bed's level and tone ease across about a second: airier in the sky, darker inside the labyrinth, warmer under Apollo. `/cv` is silent. Case studies keep the bed, without the cues.
- **The switch.** Sound stays off until the visitor answers. Until they have, the sound key lifts slightly so it can be found. With reduced motion it stays still. Turning sound off stops the bed at once.
- **The full pass.** Day and Night, from the hero through About, Achievements, the doors, Contact, the footer, `/cv` and a case study. The page transition to `/cv` still completes. No image failed to load. One fix: the About lead sat in a justified book panel at a large size, so short lines opened into rivers. The lead is ragged now. The body columns stay justified.
- **Unslop.** The skill could not be installed here, so the checklist was applied by hand. The home page is already a designed object with its own world (the signed-off cobalt, the display face, the grain, the statues). It was not restyled. No emoji, gradient text, glowing chrome or exclamation headlines. The grain and the uppercase tabs stay, because they are the brand Chanitha has signed off.
- **Weight, rechecked.** The coastline engraving at 2x is 939 KB as AVIF and still loads lazily in the footer. The cold-start frame stalls from steps 5 to 8, and a phone-class pass, stay for the step 10 checks.
