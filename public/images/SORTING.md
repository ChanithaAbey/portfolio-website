# Image sorting

Every image in `public/images/` and `public/images/projects/` was opened and matched against the photo plan (BRIEF.md section 9.5) and the case studies. No EXIF rotation was set on any file (`portrait.JPEG` reported orientation 1), so no rotation was needed. All files are JPEG or PNG at a sensible web size, so they were renamed rather than re-encoded. The one exception is the ranking screenshot, which was re-saved as PNG to match the brief's file name.

Rules followed:

- Names of people and event details are only taken from what is visible in the image or stated in the brief.
- Where the identification rests on the original file name rather than on something visible, confidence is marked **low**.
- Chanitha has given consent for every photo here to be used publicly (revision 2), so every entry in `content/photos.ts` has `consent: true`. The one exception is `projects/OptiLearn1.jpg`, which stays unused (see below).
- Photos and screenshots are never dithered. They render in muted colour with grain (BRIEF-v2 section 9).

## Photos (`public/images/`)

| Original name | New name | What I saw | Where it's used | Confidence |
| --- | --- | --- | --- | --- |
| `portrait.JPEG` | `portrait.jpg` | Chanitha, head and shoulders, dark shirt, white backdrop | About | high |
| `SEAMO2.jpg` | `seamo-stage-2020.jpg` | Stage, screen reads "SEAMO X, Southeast Asian Mathematical Olympiad, Bronze Award Winners", "2020"; students holding flags including Sri Lanka's | SEAMO achievement | high |
| `SEAMOMEDAL.jpg` | `seamo-medal.jpg` | Close-up of a bronze SEAMO medal | SEAMO achievement | high |
| `SEAMOALL.jpg` | `seamo-certificates.jpg` | Framed SEAMO bronze certificate for Chanitha Disas Abeygunawardena with two SEAMO medals, one on a "SEAMO X" ribbon | SEAMO achievement | high |
| `SEAMOMERIT.jpg` | `seamo-merit-certificate.jpg` | SEAMO X Merit Award certificate (Paper B, online, 22 countries, 16 January 2021) with medal | SEAMO achievement | high |
| `Xtreme2.jpg` | `ieeextreme-award.jpg` | IIT Excellence Award trophy on a table with the certificate reading "Chanitha Abeygunawardena, IEEEXtreme 18.0, Sri Lanka Rank 1" | IEEEXtreme achievement | high |
| `XtremeCert.jpg` | `ieeextreme-certificate.jpg` | Scan of the IIT Excellence Award 2025 certificate, "IEEEXtreme 18.0, Sri Lanka Rank 1" | IEEEXtreme achievement, Dean's List achievement | high |
| `XtremeRank.jpg` | `ieeextreme-ranking.png` | Ranking table screenshot: rank 1 (62), team CipherX, Informatics Institute of Technology | IEEEXtreme achievement, Dean's List achievement | high |
| `CursorTeam.jpg` | `cursor-team.jpg` | Six people on stage at "Cursor Colombo, 24H Buildathon" holding a "Best use of BeyondPresence, $500" cheque made out to Opti5 Labs | Cursor achievement; OptiConvo case study | high |
| `Cursor4.jpg` | `cursor-medal.jpg` | Three gold medals reading "Cursor Colombo 24H Buildathon, Best use of Beyond Presence" | Cursor achievement | high |
| `Cursor2.jpg` | `cursor-pitch.jpg` | Two presenters on the Cursor Colombo 24H Buildathon stage with a photorealistic avatar on the big screen | OptiConvo case study | high |
| `SOLO2.jpeg` | `iit-excellence-2026.jpg` | Chanitha in a suit holding an IIT Excellence Awards certificate and trophy in a hotel corridor | IIT gold achievement | high |
| `EXCELLENCE26 TEAM.jpeg` | `iit-excellence-2026-team.jpg` | Three students with certificates and a trophy, footer reads "IIT Excellence Awards 2026" | OptiConvo case study | high |
| `Pearson Edexcel.jpg` | `edexcel-ceremony.jpg` | Chanitha receiving a certificate on stage from a presenter in a red gown. The event name is not visible; matched to the Edexcel achievement from the file name | Edexcel achievement | low |
| `YARNOSMAS.jpg` | `yarnos-mas.jpg` | Five people in front of a "Unichela, MAS Intimates" sign, YarnOS banner along the bottom | YarnOS case study, What happened | high |
| `YARNOSVELONA.jpg` | `yarnos-velona.jpg` | Seven people in a meeting room with a YarnOS banner. No Velona or Threadworks branding is visible; matched from the file name | YarnOS case study | low |
| `Speaking.jpg` | `ieee-speech.jpg` | Chanitha speaking at a lectern in front of an IIT backdrop; watermark reads "VERTEX". Nothing in the frame says IEEE, so the caption names Vertex only | Experience, Vertex 25 entry | low |
| `RAS3.jpg` | `micromaze-bots.jpg` | Small maze-solving robots on a table in front of a maze; watermark reads "MICROMAZE3" | Experience, MicroMaze 3.0 entry | high |
| `HACKSPHERE.jpg` | `hacksphere-team.jpg` | Four people in front of a backdrop with Sysco LABS, IIT, Opti5 and IEEEXtreme logos and a partial "HackS..." title | Experience, HackSphere'26 entry | high |

## Project screenshots (`public/images/projects/`)

| Original name | New name | What I saw | Where it's used | Confidence |
| --- | --- | --- | --- | --- |
| `OptiLearn2.jpg` | `optilearn.jpg` | OptiLearn "Translate & Learn" screen: English text input, AI Tutor answer and a Tamil translation | OptiLearn project cover; case study hero | high |
| `OptiLearn4.jpg` | `optilearn-2.jpg` | Teacher dashboard, "Connect Students to OptiLearn": QR code, LAN address, `optilearn.local` | OptiLearn case study, How it works | high |
| `OptiLearn3.jpg` | `optilearn-3.jpg` | Teacher dashboard, Manage Users (add teacher, add student, language per student) | OptiLearn case study, What I built | high |
| `Medusa1.jpg` | `medusa.jpg` | Medusa landing page: "Clarity for your code. Confidence in every fix." with light and dark app mock-ups | Medusa project cover; case study hero | high |
| `medusa4.jpg` | `medusa-2.jpg` | Medusa investigation view: four candidate fixes side by side with tests passed, regressions and diffs | Medusa case study, How it works | high |
| `Medusa2.jpg` | `medusa-3.jpg` | Medusa architecture view: diagram, technology stack, components | Medusa case study, What I built | high |
| `medusa3.jpg` | `medusa-4.jpg` | Medusa architecture view, continued: relationships list and limitations | Medusa case study | high |
| `OptiConvo1.jpg` | `opticonvo.jpg` | OptiConvo session: avatar on the left, chat in the middle, personality sliders (mood, sassiness, formality, empathy, hostility) and context upload on the right | OptiConvo project cover; case study hero | high |
| `OptiConvo2.jpg` | `opticonvo-2.jpg` | OptiConvo landing page: "Practice conversations that scare you most", 14 AI personas, 30+ languages | OptiConvo case study | high |
| `YarnOS.jpeg` | `yarnos.jpg` | YarnOS exhibition stand at an IIT booth: dashboard screens, a YarnOS roll-up banner with a QR code. One person far in the background | YarnOS project cover; case study hero. TODO(chanitha): a clean product screenshot would make a better cover | low |
| `QuantLib.png` | `quantlib.png` | GitHub PR page, "Fix NaN from JuQuadraticApproximationEngine at zero risk-free rate #2739", merged | QuantLib project cover; case study hero | high |

## Added in revision 2

These were unused in the first pass. With consent given for all photos, they were renamed and added to `content/photos.ts`.

| Original name | New name | What I saw | Where it's used | Confidence |
| --- | --- | --- | --- | --- |
| `Xtreme.jpg` | `ieeextreme-team.jpg` | Three students with certificates and a trophy in front of the IIT Excellence Awards backdrop (2025, "35" mark) | IEEEXtreme achievement | high |
| `Cursor3.jpg` | `cursor-judges.jpg` | A presenter showing a laptop to a judging table | Cursor achievement | high |
| `Cursor.jpg` | `cursor-hall.jpg` | Wide shot of the Cursor Colombo buildathon hall | Dean's List achievement | high |
| `AWARD CEREMONY.jpeg` | `iit-excellence-2026-stage.jpg` | Five people on stage at "IIT Excellence Awards 2026", Student Competitions, Undergraduate, National Category Gold | IIT gold achievement | high |
| `EXCELLENCE AWARD 2026.jpeg` | `iit-excellence-2026-certificates.jpg` | Hand holding an Excellence Awards trophy and "Competition Awards 2026, Undergraduate, Gold" certificates | Lyceum gold achievement | high |
| `2EXCELLENCE.jpeg` | `iit-excellence-trophies.jpg` | Two IIT Excellence Award trophies held up against a wall | Scholarship achievement | low (years not visible) |
| `SOLO.jpeg` | `portrait-suit.jpg` | Chanitha head and shoulders in a suit, 516 px | About, Lyceum gold achievement | high |
| `SEAMO1.jpg` | `seamo-certificate-single.jpg` | Framed SEAMO bronze certificate with one medal | Spare | high |
| `VERTEX.jpg` | `vertex-group.jpg` | Large group photo in a hotel ballroom with IIT banners | Experience, Vertex | low |
| `RAS.jpg` | `ras-team.jpg` | Nine people in front of a sponsor wall (Lumora Frames, Sunday Times, BuildrLabs) | Experience, IEEE RAS | low |
| `RAS2.jpg` | `ras-robot.jpg` | A wheeled robot with an arm and ultrasonic sensors on a wooden floor | Experience, IEEE RAS | low |
| `MICROMAZE.jpg` | `micromaze-group.jpg` | Large group photo with "MICROMAZE3" watermark | Experience, MicroMaze 3.0 | high |
| `TechTrek.jpg` | `techtrek-workshop.jpg` | Designed social post: "TechTrek 3.0, Workshop 08", group photo, IFS logo | Experience, TechTrek 3.0 | high |
| `INFOTEL.jpeg` | `infotel-stand.jpg` | Five people in black shirts with Exhibitor lanyards at an IIT stand | YarnOS | low |
| `INFOTEL2.jpeg` | `infotel-badge.jpg` | Hand holding an "INFOTEL 2026, Exhibitor" badge in front of a YarnOS dashboard | YarnOS | high |
| `projects/optilearn.jpg` | (entry `optilearn-translate`) | OptiLearn "Translate & Learn" screen | DeepMind achievement | high |
| `projects/optilearn-2.jpg` | (entry `optilearn-connect`) | OptiLearn "Connect Students" screen | DeepMind achievement | high |

## Removed or not used

| Name | What I saw | Why | Confidence |
| --- | --- | --- | --- |
| `YARNOS.jpeg` | Same file as `projects/yarnos.jpg` (identical bytes) | Duplicate, deleted | high |
| `projects/OptiLearn1.jpg` | OptiLearn promo graphic: product mock-ups over a collage of photographs of refugees, including children's faces | Contains photos of real people of unknown source and licence. Never shown or processed | high |
| `Edited Deans List.pdf`, `Edited Scholarship.pdf` | Letters | Copied to `public/docs/deans-list.pdf` and `public/docs/scholarship-letter.pdf` and linked from there. The originals were left in place | high |

## Planned but not supplied

TODO(chanitha): these rows from the photo plan have no matching file. The site skips them silently.

- `desk-setup.jpg` (coding desk)
- `trophies.jpg` (trophies and certificates shelf)
- `press-sunday-times.jpg` (Sunday Times clipping, see `public/images/press/`)
- `optilearn-classroom.jpg` (Mahara Janadipathi Vidyalaya visit)
- `vertex-robotics.jpg` (see `VERTEX.jpg` and `RAS2.jpg` above)
