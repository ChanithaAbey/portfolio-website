# Logo sources

Logos for the Experience section. All marks are trademarks of their owners and are used only to identify the organisations Chanitha has worked or studied with.

Originals are kept in `assets-src/logos/`. `pnpm assets:process logos` writes the files here and `content/logos.json`:

- `{key}.svg` or `{key}.png` is the colour version, shown on hover.
- `{key}-mono.png` is the mask used for the monochrome state (raster logos only). Its alpha follows the ink, so details inside a logo stay visible. SVG logos are their own mask.

| Key | Organisation | Source | Notes |
| --- | --- | --- | --- |
| `opti5` | Opti5 Labs | opti5labs.com, `/logo3.png` | The pale grey lettering is darkened in the colour file so it reads on paper |
| `quantlib` | QuantLib | QuantLib repository, `Docs/images/QL-title.jpg` (also on Wikimedia Commons as `File:QL-title.jpg`, public domain) | Small original (185 × 50). The white ground was made transparent |
| `ollama` | Ollama | Simple Icons (`ollama`), CC0 | Brand colour #000000 |
| `kubernetes` | Kubernetes | Simple Icons (`kubernetes`), CC0 | Brand colour #326CE5 |
| `arrow` | Apache Arrow | Simple Icons (`apachearrow`), CC0 | Brand colour #000000 |
| `lyceum` | Lyceum International School | lyceum.lk, `lyceum-school-logo-black-2x.png` | |
| `ieee` | IEEE | Simple Icons (`ieee`), CC0 | Brand colour #00629B |
| `ieee-ras` | IEEE Robotics and Automation Society | ieee-ras.org, `ieee-ras-logo-white-full-2.svg` | Supplied white for dark grounds. The colour file fills it IEEE blue (#00629B) |
| `iit` | Informatics Institute of Technology | iit.ac.lk, `IIT-Logo-Black.png` | |
| `westminster` | University of Westminster | Wikimedia Commons, `File:University of Westminster Logo.svg`, public domain | |
| `handshake` | Handshake | Simple Icons (`handshake`), CC0 | Shown in black. The brand lime (#D3FB52) does not read on the paper ground |
| `bcs` | BCS, The Chartered Institute for IT | bcs.org, `black-logo-main.png` | |

## Missing

No official logo could be found for these, so the site shows a typographic monogram:

- `anphaema`: Anphaema International (monogram "AN")
- `scarlet`: Scarlet Fellows (monogram "SF")
