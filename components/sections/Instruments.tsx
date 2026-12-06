import { Fragment, type CSSProperties } from "react";
import { skills } from "@/content/skills";
import { certifications } from "@/content/certifications";
import { sections } from "@/content/profile";
import { Art } from "@/components/effects/Art";
import { Anvil } from "@/components/poster/Feather";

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
 * The band between Experience and Skills (BRIEF-v2 section 4.1): Piranesi's
 * Roman Forum, engraved full-bleed between two heavy rules, panning sideways
 * as it passes. With Experience and Skills on the same neutral ground, this
 * band is what separates them.
 */
function Panorama() {
  return (
    <div className="panorama" aria-hidden="true">
      <div className="panorama-plate">
        <div className="panorama-pan">
          <Art id="temple-band" decorative className="panorama-art" />
          {/* Numbered dots on the parts, as on the reference's theatre band. */}
          <span className="number-dot panorama-dot" style={{ left: "47%", "--yi": 0.3 } as CSSProperties}>
            1
          </span>
          <span className="number-dot panorama-dot" style={{ left: "92%", "--yi": 0.46 } as CSSProperties}>
            2
          </span>
        </div>
      </div>
      <div className="panorama-legend">
        <p className="panorama-tab">The Temple of Saturn, after Piranesi</p>
        <p className="panorama-key t-mono">
          <span>1</span> Portico of the temple <span>2</span> Arch of Septimius Severus
        </p>
      </div>
    </div>
  );
}

/**
 * Skills: Hephaestus (BRIEF-v2 section 10.3), on the neutral ground it shares
 * with Experience. The forge: Thorvaldsen's Vulcan with Cornelis Bos's
 * engraved smithy faint behind him, the paper darkening towards the edges,
 * and embers drifting up from the anvil. The five skill groups stand on the
 * anvil's line like tools on a bench, each lighting up like hot metal on
 * hover. Certifications sit below, one quiet line each.
 *
 * The embers are CSS (transform and opacity only) and pause off screen.
 */
export function Instruments() {
  const s = sections.skills;
  return (
    <section id={s.id} className="section skills" data-ground="neutral" aria-labelledby={`${s.id}-title`}>
      <Panorama />
      <div className="skills-scene" data-lazy="">
        <div className="skills-air" aria-hidden="true">
          {/* Bos's Forge of Vulcan, its edges faded in the file (scripts/make-forge-soft.mjs). */}
          <div className="skills-forge" />
          <div className="skills-embers">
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
        </div>
        <div className="skills-vulcan" aria-hidden="true">
          <Art id="vulcan" decorative />
        </div>

        <div className="skills-body">
          <h2 id={`${s.id}-title`} className="t-display skills-title">
            {s.title}
          </h2>
          <div className="skills-bench">
            <ul className="skills-tools">
              {skills.map((g) => (
                <li key={g.label} className="skills-tool">
                  <h3 className="skills-tool-name">{g.label}</h3>
                  <ul className="skills-items">
                    {/* Real spaces between the items, so a line can break after each dot. */}
                    {g.items.map((it, k) => (
                      <Fragment key={it}>
                        {k ? " " : null}
                        <li>{it}</li>
                      </Fragment>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <div className="skills-line" aria-hidden="true">
              <Anvil className="skills-anvil" />
            </div>
          </div>
          <ul className="skills-certs t-mono" aria-label="Certifications">
            {certifications.map((c) => (
              <li key={c.name}>
                {c.name}, {c.year}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
