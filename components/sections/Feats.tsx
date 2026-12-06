import type { CSSProperties } from "react";
import { feats } from "@/content/feats";
import { sections } from "@/content/profile";
import { getPhotos } from "@/lib/photos";
import { Art } from "@/components/effects/Art";
import { GroundContours } from "@/components/poster/GroundContours";
import { Laurel } from "@/components/poster/Laurel";
import { Print } from "@/components/poster/Print";
import { WingEdge } from "@/components/poster/WingEdge";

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
  [
    { x: 2, y: 2, w: 290, tilt: -4.5 },
    { x: 46, y: 10, w: 240, tilt: 3.5 },
    { x: 20, y: 46, w: 280, tilt: -1.5 },
  ],
];

/**
 * Achievements: Nike (BRIEF-v2 section 7) on a blue ground (BRIEF-v2.1 section 3).
 *
 * With JS and motion on a desktop, a pinned scene: about one screen of scroll
 * per achievement. The text of the next one wipes in from below as the old one
 * lifts away, the prints slide and settle with depth, and a nine-notch line at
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
      <WingEdge className="feats-wing" />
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

          <div className="feats-progress" aria-hidden="true">
            <span className="feats-progress-fill" />
            {feats.map((f, i) => (
              <span key={f.id} className="feats-notch" data-notch={i} style={{ "--at": i / (feats.length - 1) } as CSSProperties} />
            ))}
          </div>

          <ol className="feats-list">
            {feats.map((f, i) => {
              const photos = getPhotos(f.photos).slice(0, 3);
              const slots = SLOTS[photos.length];
              return (
                <li key={f.id} className="feat" data-feat={i}>
                  <div className="feat-text">
                    <p className="feat-step t-mono" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")} / {String(feats.length).padStart(2, "0")}
                    </p>
                    {f.numeral ? <p className="feat-figure">{f.numeral}</p> : null}
                    <h3 className={`feat-title ${f.numeral ? "" : "feat-title-alone"}`}>{f.title}</h3>
                    <p className="feat-meta t-mono">
                      {f.meta} · {f.date}
                    </p>
                    <ul className="feat-bullets t-book">
                      {f.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                    {f.letter ? (
                      <a className="feat-letter t-mono" href={f.letter.href}>
                        {f.letter.label}
                      </a>
                    ) : null}
                  </div>
                  <div className="feat-photos">
                    {photos.map((p, k) => (
                      <div
                        key={p.id}
                        className="feat-print"
                        data-depth={k}
                        style={{ "--x": `${slots[k].x}%`, "--y": `${slots[k].y}%`, "--z": k } as CSSProperties}
                      >
                        <Print photo={p} width={slots[k].w} tilt={slots[k].tilt} />
                      </div>
                    ))}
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
