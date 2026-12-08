import type { CSSProperties } from "react";
import { skills } from "@/content/skills";
import { certifications } from "@/content/certifications";
import { sections } from "@/content/profile";
import type { LogoKey } from "@/content/experience";
import { getLogo } from "@/lib/logos";
import { Art } from "@/components/effects/Art";
import { GroundContours } from "@/components/poster/GroundContours";
import { Panorama } from "@/components/poster/Panorama";

/** Embers: fixed positions and timings (seeded), so server and client agree. */
const EMBERS = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 34 }, () => ({
    x: 4 + rnd() * 92,
    dur: 5.5 + rnd() * 5,
    delay: -rnd() * 10,
    drift: (rnd() - 0.5) * 120,
    size: 3 + rnd() * 4,
    rise: 45 + rnd() * 45,
  }));
})();

/**
 * A certification issuer's logo, printed black: its mono mask (the ink of a
 * raster logo, or an SVG's own shape) filled with obsidian.
 */
function IssuerLogo({ id }: { id: LogoKey }) {
  const logo = getLogo(id);
  if (logo.kind !== "image") return <span className="cert-monogram">{logo.letters}</span>;
  // Fit a 140 x 40 box: wide wordmarks fill its width, square marks its height.
  const ratio = logo.w / logo.h;
  const h = Math.min(40, Math.round(140 / ratio));
  return (
    <span className="cert-logo-mark" style={{ "--mask": `url("${logo.mono}")`, width: Math.round(h * ratio), height: h } as CSSProperties} title={logo.name} />
  );
}

/**
 * Skills: Hephaestus (BRIEF-v2 section 10.3). Piranesi's Temple of Saturn
 * heads it on the paper ground, then the forge on a full blue ground, with
 * sparks drifting up through it.
 *
 * Thorvaldsen's Vulcan stands beside the title and the plates, the full
 * height of them. The skill groups are a grid of plates under the title;
 * the certifications follow under their own title, as a stacked list on a
 * white sheet, each issuer's logo in black.
 *
 * The sparks are CSS (transform and opacity only) and pause off screen.
 */
export function Instruments() {
  const s = sections.skills;
  return (
    <section id={s.id} className="section skills" data-ground="neutral" aria-labelledby={`${s.id}-title`}>
      <Panorama art="temple-band" title="The Temple of Saturn, after Piranesi" crop={0.38} />
      <div className="skills-scene" data-ground="blue">
        <GroundContours />
        <div className="skills-embers" aria-hidden="true">
          {EMBERS.map((e, i) => (
            <i
              key={i}
              className="ember"
              style={
                {
                  "--x": `${e.x.toFixed(1)}%`,
                  "--dur": `${e.dur.toFixed(2)}s`,
                  "--delay": `${e.delay.toFixed(2)}s`,
                  "--drift": `${e.drift.toFixed(0)}px`,
                  "--size": `${e.size.toFixed(1)}px`,
                  "--rise": `${e.rise.toFixed(0)}svh`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <div className="skills-body">
          <h2 id={`${s.id}-title`} className="t-display skills-title">
            {s.title}
          </h2>
          <div className="skills-vulcan" aria-hidden="true">
            <Art id="vulcan" decorative />
          </div>

          <ul className="skills-grid">
            {skills.map((g) => (
              <li key={g.label} className="skills-plate">
                <h3 className="skills-plate-name">{g.label}</h3>
                <ul className="skills-chips">
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          <div className="certs">
            <h3 className="t-display certs-title">Certifications</h3>
            <ul className="certs-list" data-paper>
              {certifications.map((c) => (
                <li key={c.name} className="cert">
                  <span className="cert-logo">
                    <IssuerLogo id={c.logo} />
                  </span>
                  <span className="cert-name">{c.title}</span>
                  <span className="cert-issuer">{c.issuer}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
