"""
Statue mattes with BiRefNet (BRIEF-v2.1 section 5). Build time only.

    python scripts/matte.py athena nike ...     (no keys: every statue below)

Needs rembg (MIT) with the CPU runtime:  pip install --no-cache-dir "rembg[cpu]".
The model downloads once to U2NET_HOME (default ~/.u2net). Set REMBG_MODEL to
pick another rembg session; the default is birefnet-general-lite, which gives
the same clean drapery edges as birefnet-general at a quarter of the size.

For each key, reads assets-src/art/{key}.jpg (or the pick's "file"), applies the crop from
scripts/asset-picks.json (as process-images.ts does), and writes the alpha
matte, at the crop's size, to assets-src/mattes/{key}.png. process-images.ts
uses it when a pick's seg.method is "matte".

A pick whose seg has "key": "wall" adds a colour key to the model's matte.
Photographed against a flat, strongly coloured wall (Vulcan, on the gallery's
maroon), the sculpture is whatever is neither that colour nor deep shadow. The
model keeps the figure well but only parts of its props (Vulcan's anvil block
and the two steps of his base); the key keeps those whole but loses marble in
deep shadow. So the two are combined, the key only from a fraction of the
height down ("from", 0 to 1), which also keeps out mouldings on the wall
behind the head. "wall" options: red (the redness, R - max(G, B), at which the
wall starts, 0 to 1), dark (the luminance under which a pixel is shadow on the
wall) and from.
"""

import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
PICKS = json.loads((ROOT / "scripts" / "asset-picks.json").read_text(encoding="utf-8"))
OUT = ROOT / "assets-src" / "mattes"
DEFAULT = ["athena", "nike", "apollo", "vulcan", "hermes", "minotaur", "column", "ariadne", "heracles", "orpheus", "medusa", "daedalus", "hermes-herm", "themis", "portrait-cut", "hermes-seated"]


def crop(img: Image.Image, box):
    if not box:
        return img
    l, t, w, h = box
    W, H = img.size
    left, top = round(l * W), round(t * H)
    return img.crop((left, top, left + round(min(w, 1 - l) * W), top + round(min(h, 1 - t) * H)))


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def wall_key(img: Image.Image, model: Image.Image, opts) -> Image.Image:
    """The model's matte, with the sculpture's props keyed against a flat coloured wall."""
    a = np.asarray(img).astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    red = r - np.maximum(g, b)
    t = opts.get("red", 0.13)
    d = opts.get("dark", 0.16)
    key = (1 - smooth(t - 0.03, t + 0.03, red)) * smooth(d - 0.04, d + 0.04, lum)
    key[: int(opts.get("from", 0) * key.shape[0])] = 0
    fg = np.maximum(np.asarray(model).astype(np.float32) / 255, key)
    # One clean shape: the largest piece, with pinholes (veins, specks) filled.
    solid = fg > 0.5
    solid = ndimage.binary_opening(solid, iterations=2)
    # Flat faces of the props in deep shadow, filled as the rectangles they are
    # ("fill": [left, top, right, bottom] in percent of the crop).
    H, W = solid.shape
    for l, t, r, btm in opts.get("fill", []):
        solid[round(t * H / 100) : round(btm * H / 100), round(l * W / 100) : round(r * W / 100)] = True
    lab, n = ndimage.label(solid)
    if n:
        sizes = ndimage.sum(solid, lab, range(1, n + 1))
        solid = lab == (1 + int(np.argmax(sizes)))
    holes = ndimage.binary_fill_holes(solid) & ~solid
    hl, hn = ndimage.label(holes)
    if hn:
        hs = ndimage.sum(holes, hl, range(1, hn + 1))
        small = np.isin(hl, 1 + np.flatnonzero(hs < solid.sum() * 0.002))
        solid |= small
    # Keep the soft edge only along the shape's border.
    edge = ndimage.binary_dilation(solid, iterations=2) & ~ndimage.binary_erosion(solid, iterations=2)
    alpha = np.where(edge, np.minimum(fg, ndimage.binary_dilation(solid, iterations=1)), solid.astype(np.float32))
    return Image.fromarray((alpha * 255).astype(np.uint8), "L")


def main():
    keys = sys.argv[1:] or DEFAULT
    session = None
    OUT.mkdir(parents=True, exist_ok=True)
    for key in keys:
        pick = next(p for p in PICKS if p["key"] == key)
        img = ImageOps.exif_transpose(Image.open(ROOT / pick.get("file", f"assets-src/art/{key}.jpg"))).convert("RGB")
        img = crop(img, pick.get("crop"))
        if session is None:
            from rembg import new_session

            session = new_session(os.environ.get("REMBG_MODEL", "birefnet-general-lite"))
        from rembg import remove

        mask = remove(img, session=session, only_mask=True)
        wall = (pick.get("seg") or {}).get("key")
        if wall == "wall":
            mask = wall_key(img, mask, (pick.get("seg") or {}).get("wall", {}))
        mask.save(OUT / f"{key}.png", optimize=True)
        print(f"matte {key}: {img.size[0]}x{img.size[1]}{' (wall key)' if wall == 'wall' else ''}")


if __name__ == "__main__":
    main()
