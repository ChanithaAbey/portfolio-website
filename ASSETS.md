# Assets

Every image on the site is one of three kinds:

1. Public-domain museum art from The Met Open Access programme (CC0).
2. Chanitha's own photos and project screenshots in `public/images/`. See `public/images/SORTING.md`.
3. Shapes drawn in code: meander borders, the labyrinth, the sparkle and icons.

There is no AI-generated imagery and no stock photography.

## Pipeline

```bash
pnpm assets          # all three steps below
pnpm assets:fetch    # download picks from The Met into assets-src/met/, write content/credits.json
pnpm assets:process  # write dithers, ink art, duotones into public/images/generated/
pnpm assets:ascii    # write content/ascii-apollo.txt
```

| Step | Script | Input | Output |
| --- | --- | --- | --- |
| Find candidates | `pnpm assets:fetch --search "Nike" "Athena"` | Met API v1.1 search | contact sheets in `.cache/search/` |
| Fetch | `scripts/fetch-assets.ts` | `scripts/asset-picks.json` | `assets-src/met/{key}.jpg` (2000 px working copies), `content/credits.json`, `content/assets.manifest.json` |
| Statues | `scripts/process-images.ts` | crop, then optional cutout | Bayer 4×4 ordered dither, 2 px cells, ink on transparent: `art/{key}-dither-day.png` (cobalt), `-night.png` (aegean), plus `{key}-full.jpg` for the cursor reveal |
| Engravings | same | crop | alpha follows darkness: `art/{key}-ink-day.png` (cobalt), `-night.png` (aegean) |
| Project covers | same | `public/images/projects/{slug}.*` | Floyd-Steinberg dither, 2 px cells: `projects/{slug}-day.png` (cobalt on marble), `-night.png` (aegean on obsidian). Covers that show a person get a duotone instead, because faces are never dithered. |
| Photos | same | `content/photos.ts` with `consent: true` | banner duotone (greyscale, shadows to cobalt and highlights to marble, lifted blacks, about 47% noise and 29% paper) in `photos/{id}-day.jpg` and `-night.jpg`, plus a 24 px blurred placeholder in `{id}-blur.txt` |
| Press | same | `content/press.ts` | round-dot 45° halftone, cobalt on marble, in `press/{name}.png` |
| ASCII | `scripts/make-ascii.ts` | Apollo engraving and `assets-src/quantlib-2739.diff` | `content/ascii-apollo.txt`, drawn only with characters from the added code lines of the QuantLib fix |

Photos without consent are never processed, and a normal run deletes any left over. To preview every photo locally, run `PREVIEW_ALL_PHOTOS=1 pnpm assets:process`, then start `PREVIEW_ALL_PHOTOS=1 pnpm dev`. Run `pnpm assets:process` again before you commit.

next/image serves the PNG and JPG masters as AVIF or WebP. Dithers are set with `image-rendering: pixelated` so the cells stay sharp.

## Museum art in use

All objects are public domain via The Met Open Access (CC0). `fetch-assets` accepts an object only when the API returns `isPublicDomain: true`. The footer credits list is built from `content/credits.json`.

| Key | Where | Treatment | Object | Source | Cutout |
| --- | --- | --- | --- | --- | --- |
| hero-daedalus | Hero | dither + reveal | Relief of Daedalus and Icarus | [255426](https://www.metmuseum.org/art/collection/search/255426) | no; the relief keeps its stone |
| hero-temple | Hero backdrop | ink | Piranesi, Ruins of the Temple of Jupiter Stator, ca. 1748 | [365362](https://www.metmuseum.org/art/collection/search/365362) | no |
| bird | Hero birds | dither | Okada Baison, A Swallow in the Rain, ca. 1891-92 | [54733](https://www.metmuseum.org/art/collection/search/54733) | auto |
| athena | Origin | dither | Marble head and torso of Athena, 1st-2nd century CE | [251476](https://www.metmuseum.org/art/collection/search/251476) | auto |
| owl-coin | Origin | dither | Silver tetradrachm of Athens, ca. 440-404 BC | [330160](https://www.metmuseum.org/art/collection/search/330160) | auto |
| nike | Feats | dither + reveal | Augustus Saint-Gaudens, Victory, 1892-1903 | [12019](https://www.metmuseum.org/art/collection/search/12019) | auto |
| forge | Workshop | ink | Cornelis Bos, The Forge of Vulcan, 1546 | [399871](https://www.metmuseum.org/art/collection/search/399871) | no |
| ship | Voyage | ink | Pieter Bruegel the Elder, Armed Three-master with Daedalus and Icarus, 1561-65 | [338707](https://www.metmuseum.org/art/collection/search/338707) | no |
| apollo | Instruments (ASCII) | ASCII | Asher Brown Durand, Apollo Belvedere, 1825 | [394436](https://www.metmuseum.org/art/collection/search/394436) | silhouette by flood fill |
| hermes | Wings | dither | Giambologna, Mercury, 17th-18th century? | [205648](https://www.metmuseum.org/art/collection/search/205648) | auto |
| icarus | Footer | ink | Stefano della Bella, Daedalus and Icarus, 1644 | [376761](https://www.metmuseum.org/art/collection/search/376761) | no |
| coastline | Footer | ink, inverted | Simon Novellanus, River Landscape with Daedalus and Icarus, ca. 1595 | [415267](https://www.metmuseum.org/art/collection/search/415267) | no |
| minotaur | 404 | dither | Antoine-Louis Barye, Theseus Slaying the Minotaur | [192857](https://www.metmuseum.org/art/collection/search/192857) | no (detail crop, gamma 0.5) |

### Cutout notes

The automatic cutout flood-fills plain studio backgrounds from the image edges. It works well on Athena, Nike, Hermes and the swallow. Three pieces would look better with a hand-made cutout:

- The Minotaur is a dark bronze detail. Even with lifted tones it reads as texture more than as a head. A hand-masked version saved over `assets-src/met/minotaur.jpg`, with the background painted white, would help. Then set `"cutout": true` and re-run `pnpm assets:process`.
- The owl coin is dark silver, so the face of Athena is faint at 260 px.
- The Daedalus relief keeps its stone ground on purpose. Cutting it out would lose the slab edge.

## Swapping an asset

1. Run `pnpm assets:fetch --search "your term"` and open `.cache/search/your-term.jpg`. Each tile is labelled with its object id.
2. In `scripts/asset-picks.json`, set the pick's `objectID`, `crop` (fractions of the image: left, top, width, height), `width` (display width in CSS px), and `cutout` or `gamma` if needed.
3. Delete `assets-src/met/{key}.jpg`, then run `pnpm assets`.

## Not shipped

- `references/`: the LinkedIn banner (PNG and PSD) is only a reference for type and photo treatment. It is never copied into `public/`, and the PSD is git-ignored.
- `assets-src/`: museum working copies and the QuantLib diff. They are committed so the pipeline re-runs offline, but they are not served.
- `public/images/projects/OptiLearn1.jpg` is kept but never used or processed. It shows photographs of refugees.

## Fonts

| Font | Use | Licence |
| --- | --- | --- |
| Ruigslay | display wordmark and section titles | 1001Fonts "Free For Personal Use". **Commercial use needs the designer's permission.** Fallback: Kalnia (OFL). Swap with `--font-display` in `app/globals.css`. |
| Switzer | body and UI | Fontshare Free Font Licence (`public/fonts/switzer/FFL.txt`) |
| Instrument Serif | quotes and fig captions | SIL OFL, via next/font/google |
| IBM Plex Mono | labels and numerals | SIL OFL, via next/font/google |
| Kalnia | display fallback | SIL OFL, via @fontsource-variable/kalnia |
