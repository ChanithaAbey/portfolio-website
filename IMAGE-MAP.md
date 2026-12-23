# Image map

Where every picture sits, and the file to replace when you want to change it.

Three kinds of picture. They are swapped in different places.

| Kind                                            | Drop the new file here                                                                              | Then                                                                                                     |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Your photos (About, Achievements, case studies) | Keep the same name and overwrite the file in the **Source file** column                             | `pnpm assets:process photos`                                                                             |
| Project screenshots (the maze and `/work`)      | Keep the same name and overwrite the file in `public/images/projects/`                              | Nothing else, unless the width or height changed. Then update those two numbers in `content/projects.ts` |
| Museum statues, clouds, engravings              | `assets-src/art/{key}.jpg`, and for a statue also `assets-src/mattes/{key}.png`                     | `pnpm assets:process art {key}`                                                                          |
| Logos                                           | `public/images/logos/{key}.webp` and `{key}-mono.webp`, or the `.svg` if that is what the table lists | `pnpm assets:process logos`                                                                              |

To **switch** which existing photo sits in a slot, change the id in the file named in **Change the slot in**. You do not have to rename the picture.

The site never reads a photo straight from `public/images/*.jpg`. It reads the processed copy in `public/images/generated/photos/{id}.jpg`. That is why the process command matters. Project screenshots are the exception: the maze and the case studies use the file in `public/images/projects/` directly.

---

## Slots still empty

These are the places a picture is allowed and nothing is there yet.

| Where                                      | What to add                                                     | Where to put it                            | Then wire it in                                          |
| ------------------------------------------ | --------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------- |
| Achievements, press scraps                 | Real press clippings only. Leave empty if you have none         | `public/images/press/`                     | `content/press.ts`                                       |
| Projects, QuantLib, wall prints 2, 3 and 4 | Up to three more shots beside the pull-request screenshot       | `public/images/projects/`                  | `figures` on the QuantLib entry in `content/projects.ts` |
| Projects, YarnOS, wide banner              | A wide 800×450 banner, like the other three projects have       | `public/images/projects/yarnos-800.webp`   | `BANNERS.yarnos` in `content/projects.ts`                |
| Projects, QuantLib, wide banner            | A wide 800×450 banner                                           | `public/images/projects/quantlib-800.webp` | `BANNERS.quantlib` in `content/projects.ts`              |
| YarnOS case study                          | A product screenshot would replace the stand photo as the cover | `public/images/projects/yarnos.jpg`        | Already the cover. Overwrite that file                   |

---

## Photos you already have that are not on the home page

They are processed and consented. Drop a replacement on the source file, or point a slot at the id.

| Id                         | Source file                                  | Ready for                             |
| -------------------------- | -------------------------------------------- | ------------------------------------- |
| `seamo-certificate-single` | `public/images/seamo-certificate-single.jpg` | A spare SEAMO certificate. Not placed |
| `seamo-merit-certificate`  | `public/images/seamo-merit-certificate.jpg`  | A spare SEAMO merit certificate. Not placed |
| `infotel-badge`            | `public/images/infotel-badge.jpg`            | YarnOS. Not placed                    |

Experience does not have a photo field on each role yet. These files are catalogued in `content/photos.ts` and waiting.

---

## Home page, top to bottom

### Hero

| Position                                                  | Image                | Replace                                                                                       |
| --------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------- |
| Sky, far cloud, left                                      | `cloud-b`            | `assets-src/art/cloud-b.jpg`                                                                  |
| Sky, far cloud, right                                     | `cloud-a`            | `assets-src/art/cloud-a.jpg`                                                                  |
| Sky, nearer cloud, left                                   | `cloud-a`            | same file as the far right cloud                                                              |
| Sky, nearer cloud, right                                  | `cloud-b`            | same file as the far left cloud                                                               |
| Left and right columns                                    | `column`             | `assets-src/art/column.jpg` and `assets-src/mattes/column.png`                                |
| Engraving rising through the clouds (Daedalus and Icarus) | `coastline`          | `assets-src/art/coastline.jpg`                                                                |
| The three cloud banks you scroll through                  | Painted, not a photo | `public/images/clouds/bank-1`, `bank-2`, `bank-3` (day and night). Regenerated, not a drop-in |

### About

| Position                 | Image                                                                                | Source file                                                           | Change the slot in                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| The statue               | `athena-scan` (flat) and `public/models/athena.glb` (the 3D model on a large screen) | Flat: rendered from the model. Model: `public/models/athena.glb`      | `components/sections/Origin.tsx`                                                                                                         |
| Portrait panel           | `portrait-cut`                                                                       | `public/images/portrait.jpg` and `assets-src/mattes/portrait-cut.png` | `components/sections/Origin.tsx`. After a new photo: `python scripts/matte.py portrait-cut`, then `pnpm assets:process art portrait-cut` |
| Behind the portrait      | `palmettes`                                                                          | `public/images/ornament/palmettes.svg`                                | `.about-me` in `app/sections.css`                                                                                                        |
| Border of the lead       | `key-frame-day`, `key-frame-night`                                                   | `public/images/ornament/key-frame-day.svg` and `-night.svg`           | `--key` on `.about-stage` in `app/sections.css`                                                                                          |
| Capital under the statue | `capital`                                                                            | `assets-src/art/capital.jpg`                                          | Shared by every pedestal                                                                                                                 |
| Column under the capital | `column`                                                                             | same column as the hero                                               | Shared by every pedestal                                                                                                                 |

### Achievements

Nike stands behind the list: `nike`, from `assets-src/art/nike.jpg` and `assets-src/mattes/nike.png`.

The prints do **not** match the award on that screen. They run strongest first. Up to four per step, in the order below. Change the ids in `featPhotos` in `content/feats.ts`. A tall print sits in the right-hand slot so its caption stays clear.

| Step | Award on screen at the same time | Prints, in order                                                | Source files                                                             |
| ---- | -------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1    | SEAMO                            | `seamo-stage-2020`, `ieeextreme-award`, `cursor-team`           | `seamo-stage-2020.jpg`, `ieeextreme-award.jpg`, `cursor-team.jpg`        |
| 2    | IEEEXtreme 18.0                  | `iit-excellence-2026-stage`, `cursor-medal`, `seamo-certificates`              | `iit-excellence-2026-stage.jpg`, `cursor-medal.jpg`, `seamo-certificates.jpg`              |
| 3    | Cursor Colombo                   | `edexcel-ceremony`, `ieee-speech`, `iit-excellence-2026`                       | `edexcel-ceremony.jpg`, `ieee-speech.jpg`, `iit-excellence-2026.jpg`                       |
| 4    | Google DeepMind / OptiLearn      | `cursor-pitch`, `seamo-medal`, `iit-excellence-trophies`                       | `cursor-pitch.jpg`, `seamo-medal.jpg`, `iit-excellence-trophies.jpg`                       |
| 5    | IIT Achiever's Award Scholarship | `cursor-judges`, `techtrek-workshop`, `infotel-stand`                          | `cursor-judges.jpg`, `techtrek-workshop.jpg`, `infotel-stand.jpg`                          |
| 6    | Dean's List                      | `vertex-group`, `micromaze-bots`, `micromaze-group`                           | `vertex-group.jpg`, `micromaze-bots.jpg`, `micromaze-group.jpg`                           |
| 7    | IIT Excellence Award 2026        | `sunday-times`, `iit-excellence-2026-certificates`, `iit-excellence-2026-team` | `sunday-times.jpeg`, `iit-excellence-2026-certificates.jpg`, `iit-excellence-2026-team.jpg` |
| 8    | Edexcel                          | `ras-team`, `hacksphere-team`                                   | `ras-team.jpg`, `hacksphere-team.jpg`                                    |
| 9    | Lyceum gold                      | `workshop`, `cursor-hall`                                       | `workshop.jpg`, `cursor-hall.jpg`                                        |

All of those source files live in `public/images/`. The SEAMO bronze medal and the academic distinction ceremony have swapped steps: the ceremony is on step 3, the medal is on step 4. `workshop` and `sunday-times` were added to `content/photos.ts` from `workshop.jpg` and `sunday-times.jpeg`. The map had written `workshop'` and `tech-trek-workshop`; the ids on the site are `workshop` and `techtrek-workshop`.

### Projects (the maze)

Five projects, in the order you walk them. Each one can pin four shots on the walls (wide screens only). A blank cell is an empty frame.

Statues in the niches, in the order you meet them. Replace with `assets-src/art/{id}.jpg` and `assets-src/mattes/{id}.png`.

| Order | Niche                                   | Id         |
| ----- | --------------------------------------- | ---------- |
| 1     | Ariadne                                 | `ariadne`  |
| 2     | Heracles                                | `heracles` |
| 3     | Orpheus                                 | `orpheus`  |
| 4     | Medusa, just before the Medusa project  | `medusa`   |
| 5     | Daedalus and Icarus, toward the way out | `daedalus` |

Wall shots. File names are under `public/images/projects/` unless noted. Edit `content/projects.ts`.

| Project   | 1                      | 2                       | 3                 | 4                                |
| --------- | ---------------------- | ----------------------- | ----------------- | -------------------------------- |
| OptiLearn | `optilearn-800.webp`   | `optilearn.jpg` (cover) | `optilearn-2.jpg` | `optilearn-3.jpg`                |
| OptiConvo | `opticonvo.jpg` (cover) | `opticonvo-2.jpg`       | `opticonvo-3.webp` | `opticonvo-4.webp`                |
| YarnOS    | `yarnos.jpg` (cover)   | `yarnos-2.webp`          | `yarnos-3.webp`    | `yarnos-4.webp`                   |
| Medusa    | `medusa-800.webp`      | `medusa-4.webp` (cover)  | `medusa-2.jpg`    | `medusa-3.jpg`                   |
| QuantLib  | `quantlib.webp` (cover) | empty                   | empty             | empty                            |

### Experience

Apollo stands on the left: `apollo`, from `assets-src/art/apollo.jpg` and `assets-src/mattes/apollo.png`.

No photographs on this section. Each role shows logos. See the logo table.

### Skills

| Position                | Image              | Replace                                                        |
| ----------------------- | ------------------ | -------------------------------------------------------------- |
| Band behind the section | `temple-band`      | `assets-src/art/temple-band.jpg`                               |
| Vulcan                  | `vulcan`           | `assets-src/art/vulcan.jpg` and `assets-src/mattes/vulcan.png` |
| Certification logos     | see the logo table | `public/images/logos/`                                         |

### Contact

| Position                | Image            | Replace                                                                                          |
| ----------------------- | ---------------- | ------------------------------------------------------------------------------------------------ |
| Band behind the section | `colosseum-band` | `assets-src/art/colosseum-band.jpg`                                                              |
| Seated Hermes           | `hermes-seated`  | `assets-src/art/hermes-seated.jpg`, then `python scripts/matte.py hermes-seated`                 |

### Footer

The same `coastline` engraving as the hero, along the bottom.

### 404

`minotaur`, from `assets-src/art/minotaur.jpg` and `assets-src/mattes/minotaur.png`. Nowhere else.

---

## Case studies (`/work/...`)

The cover is always figure 1, from `cover` in `content/projects.ts`.

| Page      | Figure   | Image                            | Source file                                  |
| --------- | -------- | -------------------------------- | -------------------------------------------- |
| OptiLearn | 1, cover | `optilearn.jpg`                  | `public/images/projects/optilearn.jpg`       |
| OptiLearn | 2        | `figures[0]`                     | `public/images/projects/optilearn-2.jpg`     |
| OptiLearn | 4        | `figures[1]`                     | `public/images/projects/optilearn-3.jpg`     |
| OptiConvo | 1, cover | `opticonvo.jpg`                  | `public/images/projects/opticonvo.jpg`       |
| OptiConvo | 2        | photo `cursor-pitch`             | `public/images/cursor-pitch.jpg`             |
| OptiConvo | 4        | `figures[0]`                     | `public/images/projects/opticonvo-2.jpg`     |
| OptiConvo | —        | `figures[1]`                     | `public/images/projects/opticonvo-3.webp`     |
| OptiConvo | —        | `figures[2]`                     | `public/images/projects/opticonvo-4.webp`     |
| OptiConvo | 5        | photo `iit-excellence-2026-team` | `public/images/iit-excellence-2026-team.jpg` |
| YarnOS    | 1, cover | `yarnos.jpg`                     | `public/images/projects/yarnos.jpg`          |
| YarnOS    | 2        | photo `yarnos-mas`               | `public/images/yarnos-mas.jpg`               |
| YarnOS    | —        | `figures[0]`–`[2]`               | `yarnos-2.webp`, `yarnos-3.webp`, `yarnos-4.webp` |
| YarnOS    | 4        | photo `yarnos-velona`            | `public/images/yarnos-velona.jpg`            |
| Medusa    | 1, cover | `medusa-4.webp`                   | `public/images/projects/medusa-4.webp`        |
| Medusa    | 3        | `figures[0]`                     | `public/images/projects/medusa-2.jpg`        |
| Medusa    | 4        | `figures[1]`                     | `public/images/projects/medusa-3.jpg`        |
| QuantLib  | 1, cover | `quantlib.webp`                   | `public/images/projects/quantlib.webp`        |

`<Photo id="...">` in the case study reads the processed photo. `<Figure i={0}>` reads `figures[0]` in `content/projects.ts`.

---

## Logos

Shown on Experience (beside the role) and on Skills (beside the certificate). Replace the file and run `pnpm assets:process logos`.

| Key           | Where                                                                      | Files                                   |
| ------------- | -------------------------------------------------------------------------- | --------------------------------------- |
| `opti5`       | Experience, Co-Founder                                                     | `opti5.webp`, `opti5-mono.webp`           |
| `quantlib`    | Experience, Open source                                                    | `quantlib.webp`, `quantlib-mono.webp`     |
| `ollama`      | Experience, Open source                                                    | `ollama.svg`                            |
| `kubernetes`  | Experience, Open source                                                    | `kubernetes.svg`                        |
| `arrow`       | Experience, Open source                                                    | `arrow.svg`                             |
| `anphaema`    | Experience, Senior Examiner                                                | `anphaema.webp`, `anphaema-mono.webp`     |
| `lyceum`      | Experience, Tutor, Education, and 6S                                       | `lyceum.webp`, `lyceum-mono.webp`         |
| `ieee`        | Experience, Vice Chair and Industry Outreach                               | `ieee.svg`                              |
| `ieee-ras`    | Experience, Vice Chair                                                     | `ieee-ras.svg`                          |
| `iit`         | Experience, Industry Outreach and Education. Skills, English Communication | `iit.webp`, `iit-mono.webp`               |
| `westminster` | Experience, Education                                                      | `westminster.svg`                       |
| `scarlet`     | Experience, Fellowships                                                    | `scarlet.webp`, `scarlet-mono.webp`       |
| `handshake`   | Experience, Fellowships                                                    | `handshake.svg`                         |
| `bcs`         | Experience, Fellowships. Skills, BCS certificate                           | `bcs.webp`, `bcs-mono.webp`               |
| `google`      | Skills, Google Cloud                                                       | `google.svg`                            |
| `microsoft`   | Skills, Microsoft                                                          | `microsoft.svg`                         |
| `upenn`       | Skills, University of Pennsylvania                                         | `upenn.svg`                             |
| `vanderbilt`  | Skills, Vanderbilt                                                         | `vanderbilt.webp`, `vanderbilt-mono.webp` |
| `duke`        | Skills, Duke                                                               | `duke.svg`                              |
| `jhu`         | Skills, Johns Hopkins                                                      | `jhu.webp`, `jhu-mono.webp`               |

All of those live in `public/images/logos/`.

---

## Museum art that is not on the site

Processed and available if you want to switch something onto one. The dev kit at `/dev/kit` shows several of them. They are not on the home page.

`athena` (the photograph; About uses the scan), `hermes` (the flying figure) and `hermes-herm` (the bearded head; Contact uses `hermes-seated`), `owl-coin`, `horse`, `amphora`, `mask`, `kylix`, `owl-cup`, `coin-herakles`, `wreath`, `inscription`, `forge`, `harbour`.

---

## Do not drop a photo on these

They are drawn by scripts. Replacing the file by hand gets overwritten the next time textures are built.

| What you see                            | File                                                              |
| --------------------------------------- | ----------------------------------------------------------------- |
| The wavy lines behind the page          | `public/images/textures/contours.svg`                             |
| The moving grain                        | `public/images/textures/grain.webp`                                |
| The wave between About and Achievements | `public/images/wave-edge.svg`                                     |
| The labyrinth stone                     | `public/textures/lab-wall.webp`, `public/textures/lab-floor.webp` |
| The grain on the labyrinth doors        | `public/images/textures/door-grain.webp`                          |
