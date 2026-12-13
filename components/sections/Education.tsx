import type { CSSProperties } from "react";
import { education } from "@/content/education";
import { sections } from "@/content/profile";
import { Logo } from "@/components/poster/Logo";
import { ArrowUpRight } from "@/components/ui/icons";
import { MeanderBorder } from "@/components/meander/Meander";
import { Art } from "@/components/effects/Art";
import { GroundContours } from "@/components/poster/GroundContours";

/**
 * A mark printed in the ground's text colour (white on the blue) from a mask:
 * the Westminster wordmark, and IIT's crest in line, so its emblem reads
 * rather than filling in as a solid shield.
 */
function Mark({ src, ratio, height, name }: { src: string; ratio: number; height: number; name: string }) {
  return (
    <span className="edu-mark" style={{ "--mask": `url("${src}")`, width: Math.round(height * ratio), height } as CSSProperties}>
      <span className="sr-only">{name}</span>
    </span>
  );
}

/**
 * Education: Hestia, keeper of the hearth, on a full blue ground between
 * Experience and Skills (both neutral), so the grounds keep alternating.
 * Built like Skills: the title top left, Hestia the full height of the
 * entries on the right, Aristotle's line on the central fire under her (the
 * Pythagoreans named it Hestia's hearth), the entries under the title in
 * Experience's type. The blue rises out of Experience as a shallow arch, like
 * the mouth of a hearth, lifted as it arrives (education-motion.ts).
 */
export function Education() {
  const s = sections.education;
  return (
    <section id={s.id} className="section education" data-ground="blue" aria-labelledby={`${s.id}-title`}>
      <div className="edu-arch" aria-hidden="true" />
      <GroundContours />
      <div className="education-body">
        <h2 id={`${s.id}-title`} className="t-display education-title">
          {s.title}
        </h2>

        <div className="education-monument">
          <div className="education-hestia" aria-hidden="true">
            <Art id="hestia" decorative />
          </div>
          <blockquote className="education-fire">
            <p>&ldquo;At the centre, they say, is fire.&rdquo;</p>
            <footer className="t-mono">
              Aristotle, <cite>On the Heavens</cite>, of the central fire the Pythagoreans called Hestia&rsquo;s hearth
            </footer>
          </blockquote>
        </div>

        <ol className="education-list">
          {education.map((entry) => (
            <li key={entry.id} className="education-entry">
              <div className="education-logo">
                {entry.id === "westminster" ? (
                  <Mark src="/images/logos/uow-mono.webp" ratio={575 / 137} height={36} name="University of Westminster" />
                ) : entry.id === "foundation" ? (
                  <Mark src="/images/logos/iit-line.webp" ratio={936 / 384} height={42} name="Informatics Institute of Technology" />
                ) : (
                  <Logo id="lyceum" height={42} />
                )}
              </div>
              <h3 className="education-degree">{entry.title}</h3>
              <p className="education-school">{entry.org}</p>
              <p className="education-dates t-mono">{entry.dates}</p>
              <p className="education-details t-book">{entry.body}</p>
              {entry.letters && (
                <ul className="education-letters">
                  {entry.letters.map(({ href, label }) => (
                    <li key={href}>
                      <a className="voy-link t-mono" href={href} target="_blank" rel="noopener">
                        {label}
                        <ArrowUpRight />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
        <MeanderBorder periods={100} className="education-meander" still />
      </div>
    </section>
  );
}
