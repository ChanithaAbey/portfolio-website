import type { CSSProperties } from "react";
import { experienceSteps } from "@/content/experience";
import { sections } from "@/content/profile";
import { Art } from "@/components/effects/Art";
import { Logo } from "@/components/poster/Logo";
import { SunRays } from "@/components/poster/SunRays";
import { ArrowUpRight } from "@/components/ui/icons";
import { InlineText } from "@/components/ui/InlineText";

/**
 * Experience: Apollo (BRIEF-v2 section 10.2), on a neutral ground (paper by
 * day, obsidian by night), so it carries straight on from the labyrinth's
 * daylight exit with no change of colour. Apollo arrives in that light, his
 * engraved sun rising behind his head.
 *
 * With JS and motion on a large screen, a pinned scene like Achievements: the
 * current role large on the left, a fade between roles that waits until the
 * previous one has gone, a progress line,
 * and Apollo on the right with the sun turning as the scroll goes. The
 * choreography lives in components/effects/voyage-motion.ts.
 *
 * On phones, under reduced motion and without JS, the same markup is a plain
 * list under Apollo.
 */
export function Voyage() {
  const s = sections.experience;
  const n = experienceSteps.length;
  return (
    <section id={s.id} className="section voyage" data-ground="neutral" aria-labelledby={`${s.id}-title`} style={{ "--steps": n } as CSSProperties}>
      <div className="voy-pin">
        <div className="voy-stage">
          <div className="voy-light" aria-hidden="true" />
          <div className="voy-apollo" aria-hidden="true">
            <div className="voy-sun">
              <SunRays />
            </div>
            <Art id="apollo" decorative className="voy-apollo-art" />
          </div>

          <h2 id={`${s.id}-title`} className="t-display voy-title">
            {s.title}
          </h2>

          <div className="voy-progress" aria-hidden="true">
            <span className="voy-progress-fill" />
            {experienceSteps.map((e, i) => (
              <span key={e.id} className="voy-notch" data-notch={i} style={{ "--at": i / (n - 1) } as CSSProperties} />
            ))}
          </div>

          <ol className="voy-list">
            {experienceSteps.map((e, i) => (
              <li key={e.id} className="voy-step" data-step={i} data-entry={e.id}>
                <div className="voy-copy">
                  <div className="voy-text">
                    <p className="voy-count t-mono" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                    </p>
                    <h3 className="voy-role">{e.title}</h3>
                    <p className="voy-org">{e.org}</p>
                    <p className="voy-dates t-mono">{e.dates}</p>
                    <ul className="voy-logos" aria-label="Organisations">
                      {e.logos.map((l) => (
                        <li key={l}>
                          <Logo id={l} height={26} />
                        </li>
                      ))}
                    </ul>
                    <ul className="voy-lines t-book">
                      {e.lines.map((l) => (
                        <li key={l.text}>
                          <InlineText text={l.text} />
                          {l.href ? (
                            <>
                              {" "}
                              <a className="voy-link t-mono" href={l.href} rel="noopener" target="_blank">
                                {l.linkLabel}
                                <ArrowUpRight />
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            </>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
