"""
Statue mattes with BiRefNet (BRIEF-v2.1 section 5). Build time only.

    python scripts/matte.py athena nike ...     (no keys: every statue below)

Needs rembg (MIT) with the CPU runtime:  pip install --no-cache-dir "rembg[cpu]".
The model downloads once to U2NET_HOME (default ~/.u2net). Set REMBG_MODEL to
pick another rembg session; the default is birefnet-general-lite, which gives
the same clean drapery edges as birefnet-general at a quarter of the size.

For each key, reads assets-src/art/{key}.jpg, applies the crop from
scripts/asset-picks.json (as process-images.ts does), and writes the alpha
matte, at the crop's size, to assets-src/mattes/{key}.png. process-images.ts
uses it when a pick's seg.method is "matte".
"""

import json
import os
import sys
from pathlib import Path

from PIL import Image, ImageOps
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
PICKS = json.loads((ROOT / "scripts" / "asset-picks.json").read_text(encoding="utf-8"))
OUT = ROOT / "assets-src" / "mattes"
DEFAULT = ["athena", "nike", "apollo", "vulcan", "hermes", "minotaur", "column", "ariadne", "heracles", "orpheus", "medusa", "daedalus"]


def crop(img: Image.Image, box):
    if not box:
        return img
    l, t, w, h = box
    W, H = img.size
    left, top = round(l * W), round(t * H)
    return img.crop((left, top, left + round(min(w, 1 - l) * W), top + round(min(h, 1 - t) * H)))


def main():
    keys = sys.argv[1:] or DEFAULT
    session = new_session(os.environ.get("REMBG_MODEL", "birefnet-general-lite"))
    OUT.mkdir(parents=True, exist_ok=True)
    for key in keys:
        pick = next(p for p in PICKS if p["key"] == key)
        img = ImageOps.exif_transpose(Image.open(ROOT / "assets-src" / "art" / f"{key}.jpg")).convert("RGB")
        img = crop(img, pick.get("crop"))
        mask = remove(img, session=session, only_mask=True)
        mask.save(OUT / f"{key}.png", optimize=True)
        print(f"matte {key}: {img.size[0]}x{img.size[1]}")


if __name__ == "__main__":
    main()
