# Assets

Every image on the site is one of four kinds:

1. Public-domain and CC0 museum art: statues, artefacts, engravings, cloud studies, and figures traced from Greek vases. One statue is not from a museum source: the seated Hermes in Contact, supplied by Chanitha.
2. Chanitha's own photos and project screenshots in `public/images/`. Chanitha has given consent for all of them to be used publicly. See `public/images/SORTING.md`.
3. Organisation logos in `public/images/logos/`. See `public/images/logos/SOURCES.md`.
4. Shapes drawn in code: meander borders, the labyrinth, the sparkle and icons.

There is no AI-generated imagery and no stock photography, as far as the sources above record. The origin of the supplied statue in Contact is not recorded.

## Pipeline

```bash
pnpm assets                      # fetch, process, icons, textures
pnpm assets:fetch [keys...]      # download picks into assets-src/art/, write content/credits.json
pnpm assets:process              # everything below
pnpm assets:process art [keys]   # museum art only, optionally just some keys
pnpm assets:process photos       # personal photos
pnpm assets:process logos        # Experience logos
pnpm assets:process texture      # the one background dither texture
```

### Fetch (`scripts/fetch-assets.ts`)

Picks live in `scripts/asset-picks.json`, one per line. Each pick names a source and an object, and the script checks the licence of every object before downloading it:

| Source | Accepted when |
| --- | --- |
| `met`, The Met Open Access | `isPublicDomain === true` |
| `commons`, Wikimedia Commons | the licence is Public domain, PDM or CC0 |
| `cma`, Cleveland Museum of Art | `share_license_status === "CC0"` |
| `aic`, Art Institute of Chicago | `is_public_domain === true` |
| `supplied`, given by Chanitha | Never fetched. The files are already in the repo, and the credit in `content/credits.json` is written by hand and kept |

Working copies go to `assets-src/art/{key}.jpg` (2400 px on the long side by default). Each accepted object is written to `content/credits.json` with its title, artist, date, link and licence. A pick can override `title`, `artist` and `date`, because Commons metadata often names the photo file and the photographer rather than the work.

### Process (`scripts/process-images.ts`)

| Kind | Treatment | Output |
| --- | --- | --- |
| `statue`, `artefact` | A realistic cutout. The statues and the hero column use a BiRefNet alpha matte (`seg.method: "matte"`, see below). Elsewhere the background is removed by a colour-model segmentation, refined twice in the style of GrabCut. It is seeded from the image border and the pick's `fg` boxes, and can be limited by a hand-traced `poly`. Then a border flood, a guided filter at full size, and a 1 px matte. The result is greyscale with a gentle S-curve and a little grain. Night is a pale blue-white grade. Statues with `shadow` get a soft contact shadow. | `public/images/art/{key}-{day,night}-{1x,2x}.{avif,webp}` |
| `engraving` | Alpha follows the ink. One theme-neutral mask that CSS fills black in Day and pale blue (#C9D8FF) in Night | `art/{key}-ink-{1x,2x}.{avif,webp}` |
| `cloud` | Only the bright cloud tops are kept, and blue sky is removed. The shading is tinted blue-grey in Day and cobalt in Night | `art/{key}-{day,night}-...` |
| `silhouette` | Black-figure (or, with `invert`, red-figure) vase figures. Each is thresholded, traced with marching squares, simplified and smoothed | SVG paths in `content/silhouettes.json`, filled with `currentColor` |
| photos | Muted colour (82% saturation), lifted blacks, about 6% grain. Capped at 840 px (photos) or 720 px (screenshots), twice the 420 px and 360 px display limits | `public/images/generated/photos/{id}.jpg` and a 24 px blur placeholder `{id}-blur.txt` |
| logos | Colour file plus a mono mask whose alpha follows the ink | `public/images/logos/`, `content/logos.json` |
| texture | A Bayer 4×4 dither of `temple-band`, for background use only | `public/images/textures/dither-temple.webp` |
| contour field | `pnpm assets:textures`: isolines of a smooth periodic noise field, as one seamless 1200 px tile | `public/images/textures/contours.svg` |

`content/assets.manifest.json` lists every art key with its alt text, size and file stems. `lib/assets.ts` reads it, and `components/effects/Art.tsx` renders each piece as a CSS background through `image-set()` (AVIF, then WebP, at 1x and 2x). Day and Night switch with `[data-theme]`, so a visitor downloads only the active theme's file.

No dithering and no ASCII on main art (BRIEF-v2 section 9). The background dither texture is the only one.

### Segmentation settings (`seg` in a pick)

| Field | Meaning |
| --- | --- |
| `method` | `matte` (the BiRefNet matte in `assets-src/mattes/{key}.png`), `model` (colour model), `luma` (brighter or darker than the border, plus `chroma` for painted pottery on grey), `poly` (hand-traced outline only) or `density` |
| `poly` | Hand-traced outline, in percent of the crop. Nothing outside it is kept |
| `cutPoly` | Hand-traced holes, in percent of the crop |
| `fg`, `bg` | Seed boxes `[left, top, width, height]` as fractions of the crop |
| `hole` | Pixels scoring below this are background even when enclosed, such as gaps between limbs or handle loops |
| `cut`, `keep` | Boxes forced to background or foreground |
| `t`, `hi`, `tol` | Thresholds for the score and for the background flood |
| `unmix` | `matte` only: the luminance of the plain wall behind the subject. The wall is taken out of half-transparent edge pixels (loose hair) and the matte keeps its softness |

A pick for a statue can also set `file` (a source image outside `assets-src/art/`), `gamma`, `flush` (no margin under the figure, so its base stands on a line), `grade` (how much of the marble grade to apply, 0 to 1; `hermes-seated` arrived graded and takes about a third) and `color` (the photograph's own colour, Day and Night, in place of the marble grade; `portrait-cut` uses it).

`crop` is `[left, top, width, height]` as fractions of the source image. Set `SEG_DEBUG=<folder>` to dump the score, flood and mask images for a pick.

### BiRefNet mattes (BRIEF-v2.1 section 5)

`scripts/matte.py` runs rembg (MIT) with the `birefnet-general-lite` model on a pick's cropped original. It writes the alpha matte to `assets-src/mattes/{key}.png`. This is a build-time step, and only the processed images ship. You only need Python with `pip install "rembg[cpu]"` to re-cut a statue.

```
python scripts/matte.py athena nike     # no keys: every statue and the column
pnpm assets:process art athena nike
```

Each statue's BiRefNet cut was compared with its earlier colour-model cutout at 200% zoom, in Day and Night. BiRefNet won every time:

| Key | Winner | Notes |
| --- | --- | --- |
| athena | BiRefNet | The helmet is whole and the edge is clean. The old cut was ragged around the helmet. |
| nike | BiRefNet | Cleaner wing and drapery edges, with no halo. |
| apollo | BiRefNet | A new, draped photo (see section 7 below), so only the BiRefNet cut exists. |
| themis | BiRefNet | Added for the Oracle's header, so only the BiRefNet cut exists. |
| vulcan | BiRefNet and a wall key | No holes in the figure. The old cut punched holes where the bronze was close to the background tone. The anvil block and the two-step base are keyed against the gallery's maroon wall (`seg.key: "wall"` in scripts/matte.py), which the model alone kept only in part. |
| hermes | BiRefNet | Cleaner fingers and hat-wing edges. Now cropped above the hips (see below), with `gamma` 0.7 so the dark bronze reads pale at night. |
| minotaur | BiRefNet | Cleaner horns and break edge, with no background specks. |
| column | BiRefNet | Re-fetched at full size (1352×4000) for the hero portico (v2.1 section 8). The fluting edges are straight. |

The first Icarus (Goltzius) also cut cleanly, with none of the old cut's hatch lines, but it was then replaced under section 7. The new Icarus is an etching with a hatched sky, and BiRefNet kept every hatch line. So it uses a hand-traced `poly` instead, which is clean at its 36 px size in the footer.

## Museum art in use

| Key | Kind | Work | Source |
| --- | --- | --- | --- |
| athena | statue | Athena, Roman copy after Kresilas (Louvre). Only on /dev/kit now; About uses the 3D scan | Commons, CC0 |
| nike | statue | Winged Victory of Samothrace (Louvre) | Commons, CC0 |
| minotaur | statue | Minotaur, fragment of a group with Theseus (Palazzo Massimo) | Commons, CC0 |
| apollo | statue | Apollo Citharoedus (Apollo Musagetes), Roman, 2nd century AD (Vatican, Pio-Clementino), photograph by Jastrow | Commons, public domain |
| themis | statue | Themis of Rhamnous, signed by Chairestratos, ca. 300 BCE (National Archaeological Museum, Athens). Themis held the oracle at Delphi before Apollo, and the Kodros Painter's cup shows her as its priestess. In the Oracle's header | Commons, CC0 |
| vulcan | statue | Bertel Thorvaldsen, Vulcan, whole with his anvil block and base | Commons, CC0 |
| hermes | statue | Francesco Righetti after Giambologna, Flying Mercury (cropped above the hips). Not used | Commons, CC0 |
| hermes-herm | statue | Marble head of a bearded Hermes, from a herm. Not used since Contact took the seated statue | The Met 255016 |
| hermes-seated | statue | Marble statue of a seated young man in a draped cloak, standing in for Hermes beside Contact. The supplied picture (615 x 861) had a checkerboard painted behind it; the matte removes it, and `keep` holds the pale slab under his foot | Supplied by Chanitha |
| portrait-cut | statue | Chanitha's own portrait (`public/images/portrait.jpg`), its background removed and its colour kept; nothing else is changed. In About | Chanitha |
| ariadne | statue | Sleeping Ariadne, plaster cast by Orazio Albrizio, ca. 1650, after the Vatican marble (Real Academia de San Fernando), photograph by Laci3. The first niche | Commons, CC0 |
| heracles | statue | Statue of a bearded Hercules in the lion skin, Roman, 68-98 CE. Cropped above the waist, under section 7. The second niche | The Met 247001 |
| orpheus | statue | Antonio Canova, Orpheus, 1775-76 (Museo Correr), photograph by Vassil. Covered at the hips by the skin he wears. Lifted with `gamma` because the photograph is lit from behind. The third niche | Commons, CC0 |
| medusa | statue | Antonio Canova, Head of Medusa, ca. 1801. The mounting rod above the hair is cut away with a `cutPoly`. The fourth niche, before the Medusa project | The Met 204759 |
| daedalus | statue | Antonio Canova, Daedalus and Icarus, 1777-79 (Museo Correr), photograph by Didier Descouens. Cropped above Icarus's waist, under section 7. The fifth niche | Commons, public domain |
| owl-coin | artefact | Silver tetradrachm of Athens. Not used since About took the portrait panel | The Met 330160 |
| coin-herakles | artefact | Silver tetradrachm with Herakles | The Met 247146 |
| mask | artefact | Terracotta comic mask | The Met 241076 |
| kylix | artefact | Komast cup, KX Painter | The Met 251200 |
| owl-cup | artefact | Terracotta owl skyphos | The Met 257599 |
| wreath | artefact | Gold funerary wreath | The Met 254968 |
| capital | artefact | Limestone Ionic capital | The Met 242347 |
| column | artefact | Marble column with base and capital | The Met 250646 |
| horse | artefact | Bronze statuette of a horse. Not used since the niches took the myth statues | The Met 251268 |
| amphora | artefact | Panathenaic prize amphora, Euphiletos Painter | The Met 248902 |
| inscription | artefact | Fragmentary marble inscription | The Met 252472 |
| temple-band | engraving | Piranesi, Temple of Concord with the Temple of Saturn | The Met 400194 |
| colosseum-band | engraving | Piranesi, the Colosseum (Veduta dell'Anfiteatro Flavio), from "Vedute di Roma" | The Met 360270 |
| paestum-colonnade | engraving | Piranesi, the Basilica at Paestum, plate II of "Différentes vues de Pesto" (behind the portrait in About) | Wikimedia Commons, public domain |
| paestum-temple | engraving | Piranesi, the Temple of Neptune at Paestum, plate X of the same set (round the lead in About) | Wikimedia Commons, public domain |
| forge | engraving | Cornelis Bos, The Forge of Vulcan, 1546 (top band only). No longer behind the Skills grid | The Met 399871 |
| coastline | engraving | Simon Novellanus, River Landscape with Daedalus and Icarus | The Met 415267 |
| harbour | engraving | The arrival of Henri III at the Lido, 1591 | The Met 669493 |
| cloud-a | cloud | Simon Denis, Cloud Study (Early Evening) | The Met 438642 |
| cloud-b | cloud | Simon Denis, Cloud Study (Distant Storm) | The Met 438643 |

Silhouettes (`content/silhouettes.json`):

| Name | Traced from |
| --- | --- |
| `komast-runner`, `komast-dancer` | the komast cup (`kylix`) |
| `runners` | the Panathenaic amphora (`amphora`) |
| `kitharode` | Berlin Painter amphora, red-figure (The Met 254896) |

Full credits, with links, are in `content/credits.json` and the footer.

### 3D statue scans (BRIEF-v2.1 section 6)

| Key | Source | Model | Flat fallback |
| --- | --- | --- | --- |
| athena | SMK Royal Cast Collection, KAS255, Athena (Pallas Giustiniani), via Scan the World. Public domain (SMK), licence confirmed by Chanitha | `public/models/athena.glb`: 109,756 triangles, meshopt, 0.66 MB | `athena-scan`, a render of the model at its starting pose |

Not used: the Athens Minotaur torso (NAM 3867, Scan the World). It stood at the end of the labyrinth until Chanitha's feedback after step 7, which ends the walk in daylight instead; `public/models/minotaur.glb` is deleted. Also not used: the Palazzo Massimo Minotaur scan (inv. 2475). Seen from the front it shows genitals, so it fails section 7 below. The flat `minotaur` cutout of the same statue passes, because its photograph breaks off above the hips; it now appears only on the 404 page.

The labyrinth's marble is not a photograph. `node scripts/make-labyrinth-textures.mjs` draws it from periodic value noise and writes two small tiles to `public/textures/`: `lab-wall.webp` (10 KB, with a meander frieze, plinth and joints) and `lab-floor.webp` (16 KB, flagstones). The frieze uses `scripts/meander-path.mjs`, the same Greek key as `meanderBorder()` in `lib/meander.ts`.

```
pnpm assets:3d                          # STL in assets-src/3d/ (git-ignored) to GLB
node scripts/render-3d-posters.mjs      # with pnpm dev running: the flat fallbacks
```

`scripts/make-3d.ts` lists each model with its file, target triangles and up axis. Every scan needs a CC0 or CC BY licence and must pass section 7 below before it is added. Add its credit by hand to `content/credits.json` with a `source` that is not a museum source (`scan`); `fetch-assets` keeps such entries.

### No visible genitals (BRIEF-v2.1 section 7)

No statue, engraving, silhouette, 3D scan or artwork on the site may show visible genitals. For each figure, the order of preference is:

1. A draped or clothed version.
2. A bust, or a crop above the hips.
3. A version with a fig leaf.
4. A different artwork.

Every pick was checked at full size on 6 December 2026:

| Key | Result | Change |
| --- | --- | --- |
| apollo | Failed. The Apollo Belvedere is nude. | Replaced by the draped Apollo Citharoedus from the same museum (option 1). |
| hermes | Failed. Righetti's Flying Mercury is nude. | Cropped above the hips: head, raised arm and chest (option 2). |
| hermes-seated (added later) | Pass. Draped from the waist down. | None. |
| icarus | Failed. Goltzius's Icarus is nude and seen from the front, and the pose can't be cropped. | Replaced by Stefano della Bella's falling Icarus, seen from behind and draped at the hips (option 4). Removed from the footer in Revision 2, so its files, masks and credit are now deleted. |
| forge | Failed. The standing Cupid in Cornelis Bos's Forge of Vulcan is nude and seen from the front. | Cropped to the top band of the print (option 2). |
| daedalus | Failed. Canova's Icarus is nude. | v2.1 section 1 had already removed it from the hero. Its files and credit are now deleted. |
| athena, nike, themis | Pass. Fully draped. | None. |
| minotaur | Pass. The fragment breaks off above the hips. | None. |
| vulcan | Pass. The apron covers him. | None. |
| silhouettes | Pass. The figures are clothed, turned away, or too small to show anatomy. | None. |
| coastline, harbour, temple-band, colosseum-band, paestum-colonnade, paestum-temple | Pass. The figures are tiny, clothed or far away. | None. |
| artefacts | Pass. | None. |

New picks, including the 3D scans for v2.1 section 6, are checked the same way before they are processed.

### Known cutout limits

- **Vulcan.** The dark gap behind the legs is part of the sculpture (the quiver and stump), not background.
- **Horse.** Tiny traces of the museum mounting rods remain under two hooves.

To improve a cutout, tighten its `poly` or add a `cutPoly`, then run `pnpm assets:process art <key>`.

### Labyrinth doors and project prints

- **Door grain.** `node scripts/make-door-grain.mjs` draws `public/images/textures/door-grain.webp` (115 KB): three planks of flat-sawn grain as contour lines, with cathedral arches and knots, in the same line language as the contour field. It is a white alpha mask, so CSS fills it with the theme's colour. It loads only once the labyrinth is within a screen.
- **Door medallion.** The classical seven-circuit labyrinth of the Knossos coins, drawn in code (`lib/cretan.ts`) as an inline SVG. No file.
- **Banners.** `public/images/projects/optilearn-800.webp`, `opticonvo-800.webp` and `medusa-800.webp` (800 × 450, 23 to 39 KB) are each project's first print in the labyrinth. Chanitha confirmed permission for the OptiLearn banner, which shows photographs from the project's own material.
- **Cursor pitch.** `public/images/cursor-pitch.jpg` (Chanitha pitching OptiConvo at the Cursor Colombo Buildathon) is one of OptiConvo's four prints.
- **Placeholders.** Each project has four print slots (`wallOf()` in `content/projects.ts`). Slots without a photo show an empty hatched print: YarnOS and the QuantLib fix have some, and the four prints around the other projects are all empty for now.

## Swapping an asset

1. Find a candidate on one of the four sources and check its licence.
2. In `scripts/asset-picks.json`, set the pick's `source`, `id`, `crop`, `width` (display width in CSS px) and `seg`.
3. Delete `assets-src/art/{key}.jpg`, then run `pnpm assets:fetch {key}` and `pnpm assets:process art {key}`.

## Not shipped

- `references/`: reference images for the design. They are never copied into `public/`, and the folder is git-ignored.
- `assets-src/`: working copies of the museum art and the logo originals. They are committed so the pipeline re-runs offline, but they are not served.
- `public/images/projects/OptiLearn1.jpg` is kept but never used or processed. It shows photographs of refugees. (The smaller `optilearn-800.webp` banner is used, with Chanitha's permission.)

## Fonts

| Font | Use | Licence |
| --- | --- | --- |
| Ruigslay | display wordmark and section titles | 1001Fonts "Free For Personal Use". **Commercial use needs the designer's permission.** Fallback: Kalnia (OFL). Swap with `--font-display` in `app/globals.css`. |
| Switzer | body and UI | Fontshare Free Font Licence (`public/fonts/switzer/FFL.txt`) |
| Newsreader | body copy in the story sections (15 to 16 px, max 34ch) | SIL OFL, via next/font/google |
| Instrument Serif | large italic pull lines | SIL OFL, via next/font/google |
| IBM Plex Mono | labels and numerals | SIL OFL, via next/font/google |
| Kalnia | display fallback | SIL OFL, via @fontsource-variable/kalnia |
