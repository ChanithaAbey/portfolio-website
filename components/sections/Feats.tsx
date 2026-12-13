import type { CSSProperties } from "react";
import { featPhotos, feats } from "@/content/feats";
import { sections } from "@/content/profile";
import { getPhotos } from "@/lib/photos";
import { Art } from "@/components/effects/Art";
import { GroundContours } from "@/components/poster/GroundContours";
import { Laurel } from "@/components/poster/Laurel";
import { Print } from "@/components/poster/Print";
import { WaveEdge } from "@/components/poster/WaveEdge";

/** Keeps hyphenated words such as "24-Hour" whole: a display title never breaks at its hyphen. */
function keepHyphens(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function renderBullet(text: string) {
  return text.split(/(\*\*(?:\\\*|[^*])+\*\*|\*[^*]+\*)/u).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2).replaceAll("\\*", "*")}</strong>;
    return <em key={i}>{part.slice(1, -1)}</em>;
  });
}

/** Tall photos print narrower, so they keep to the slot's height. */
function printScale(aspect: number) {
  return aspect < 0.65 ? 0.64 : aspect < 0.9 ? 0.74 : 1;
}

/**
 * Display width of the photograph. The front print of a cluster sits low,
 * so a tall one there is pulled in further to stay inside the stage.
 */
function placedWidth(slotW: number, aspect: number, front: boolean) {
  const tight = front && aspect < 0.85 ? 0.8 : 1;
  return Math.round(slotW * printScale(aspect) * tight);
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

/**
 * Where each print sits in the right half, back to front: left and top as
 * percentages of the photo area, width in px, tilt in degrees.
 */
const SLOTS: { x: number; y: number; w: number; tilt: number }[][] = [
  [],
  [{ x: 18, y: 18, w: 320, tilt: -3 }],
  [
    { x: 4, y: 6, w: 310, tilt: -4 },
    { x: 40, y: 40, w: 290, tilt: 3 },
  ],
  // The front print sits below the back one and clear of the right one, so no caption is covered.
  [
    { x: 2, y: 2, w: 290, tilt: -4.5 },
    { x: 50, y: 10, w: 250, tilt: 3.5 },
    { x: 6, y: 54, w: 270, tilt: -1.5 },
  ],
  // Four prints: two across the top, a wide one along the bottom, the tall one in front on the right.
  [
    { x: 0, y: 0, w: 250, tilt: -3.5 },
    { x: 0, y: 58, w: 300, tilt: 1.5 },
    { x: 50, y: 0, w: 200, tilt: 3 },
    { x: 54, y: 48, w: 176, tilt: -2 },
  ],
];

/**
 * Step 9: two landscapes stacked with a clear gap, same polaroid language as the
 * other steps but without the diagonal overlap of the default two-print slots.
 */
const TIGHT: Record<number, { x: number; y: number; w: number; tilt: number }[]> = {
  8: [
    { x: 16, y: 4, w: 340, tilt: -2.5 },
    { x: 20, y: 50, w: 320, tilt: 2 },
  ],
};

/**
 * Achievements: Nike (BRIEF-v2 section 7) on a blue ground (BRIEF-v2.1 section 3).
 *
 * With JS and motion on a desktop, a pinned scene: about one screen of scroll
 * per achievement. The text of the current one fades away before the next
 * fades in, so the two never overlap. The prints (strongest first, not tied
 * to the text: featPhotos)
 * slide and settle with depth, and a nine-notch line at
 * the far left shows the place. The Winged Victory stands behind the split, cut
 * off by the frame, her wings moving a little with the scroll. A faint Roman
 * numeral and laurel outlines sit behind everything. The choreography lives in
 * components/effects/feats-motion.ts.
 *
 * On phones, under reduced motion and without JS, the same markup is a plain
 * list, each achievement with its photos beside it.
 */
export function Feats() {
  const s = sections.achievements;
  return (
    <section id={s.id} className="section feats" data-ground="blue" aria-labelledby={`${s.id}-title`} style={{ "--steps": feats.length } as CSSProperties}>
      <WaveEdge className="feats-wave" />
      <GroundContours />
      <div className="feats-pin" data-feats>
        <div className="feats-stage">
          <div className="feats-backdrop" aria-hidden="true">
            <div className="feats-tint" />
            <Laurel className="feats-laurel" size={760} />
            {feats.map((f, i) => (
              <span key={f.id} className="feats-roman" data-roman={i}>
                {ROMAN[i]}
              </span>
            ))}
          </div>

          <div className="feats-nike" aria-hidden="true">
            <Art id="nike" decorative />
          </div>

          <h2 id={`${s.id}-title`} className="t-display feats-title">
            {s.title}
          </h2>

          {/* One label over the prints for the whole pinned scene: the photos are a gallery, not tied to the text. */}
          <div className="feats-gallery" aria-hidden="true">
            <p className="feat-gallery t-mono">Gallery</p>
          </div>

          <div className="feats-progress" aria-hidden="true">
            <span className="feats-progress-fill" />
            {feats.map((f, i) => (
              <span key={f.id} className="feats-notch" data-notch={i} style={{ "--at": i / (feats.length - 1) } as CSSProperties} />
            ))}
          </div>

          <ol className="feats-list">
            {feats.map((f, i) => {
              const photos = getPhotos(featPhotos[i] ?? []).slice(0, 4);
              const slots = TIGHT[i] ?? SLOTS[photos.length];
              return (
                <li key={f.id} className="feat" data-feat={i}>
                  <div className="feat-text">
                    <p className="feat-step t-mono" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")} / {String(feats.length).padStart(2, "0")}
                    </p>
                    <h3 className="feat-title" data-compact={f.id !== "ieeextreme" && f.id !== "iit-gold" ? "" : undefined}>
                      {keepHyphens(f.title)}
                    </h3>
                    <p className="feat-meta t-mono">
                      {f.meta}{f.date ? ` · ${f.date}` : ""}
                    </p>
                    <ul className="feat-bullets t-book">
                      {f.bullets.map((b) => (
                        <li key={b}>{renderBullet(b)}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="feat-photos">
                    {photos.length ? (
                      <p className="feat-gallery-inline" aria-hidden="true">
                        <span className="feat-gallery t-mono">Gallery</span>
                      </p>
                    ) : null}
                    {photos.map((p, k) => {
                      const imgW = placedWidth(slots[k].w, p.width / p.height, photos.length >= 3 && k === photos.length - 1);
                      return (
                        <div
                          key={p.id}
                          className="feat-print"
                          data-depth={k}
                          style={{ "--x": `${slots[k].x}%`, "--y": `${slots[k].y}%`, "--z": k, "--print-w": `${imgW + 16}px` } as CSSProperties}
                        >
                          <Print photo={p} width={imgW} tilt={slots[k].tilt} />
                        </div>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
