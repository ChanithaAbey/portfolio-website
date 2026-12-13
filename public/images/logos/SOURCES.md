# Logo sources

Logos for the Experience section, and for the certification issuers in Skills. All marks are trademarks of their owners and are used only to identify the organisations Chanitha has worked or studied with.

Originals are kept in `assets-src/logos/`. `pnpm assets:process logos` writes the files here and `content/logos.json`:

- `{key}.svg` or `{key}.webp` is the colour version, shown on hover.
- `{key}-mono.webp` is the mask used for the monochrome state (raster logos only). Its alpha follows the ink, so details inside a logo stay visible. SVG logos are their own mask.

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
| `anphaema` | Anphaema International | Supplied by Chanitha (`anphaema.jpg`) | JPEG on white: the ground is keyed out and edges un-mixed from it, then trimmed |
| `scarlet` | Scarlet Fellows | Supplied by Chanitha (`scarlet.png`) | 1024 px on a cream ground: keyed out, trimmed and resized to 192 px tall |
| `google` | Google Cloud (certification issuer) | Wikimedia Commons, `File:Google 2015 logo.svg`, public domain | |
| `microsoft` | Microsoft (certification issuer) | Wikimedia Commons, `File:Microsoft logo (2012).svg`, public domain | The squares with the wordmark |
| `upenn` | University of Pennsylvania (certification issuer) | Wikimedia Commons, `File:University of Pennsylvania wordmark.svg`, public domain | "Penn" over "University of Pennsylvania" |
| `vanderbilt` | Vanderbilt University (certification issuer) | Wikimedia Commons, `File:Vanderbilt University logo.svg`, public domain | Rasterised to a 192 px tall PNG: the SVG is 335 KB of traced paths |
| `duke` | Duke University (certification issuer) | Wikimedia Commons, `File:Duke University logo.svg`, public domain | |
| `jhu` | Johns Hopkins University (certification issuer) | Wikimedia Commons, `File:Johns Hopkins University logo.png`, public domain | |
