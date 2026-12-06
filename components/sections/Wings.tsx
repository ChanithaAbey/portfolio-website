import type { CSSProperties } from "react";
import { contact, profile, sections } from "@/content/profile";
import { ArrowUpRight } from "@/components/ui/icons";
import { Art } from "@/components/effects/Art";
import { GroundContours } from "@/components/poster/GroundContours";
import { Feather } from "@/components/poster/Feather";
import { CopyEmail } from "./CopyEmail";
import { ContactForm } from "./ContactForm";
import { CalInline } from "./CalInline";

/** Seeded, so server and client agree. */
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

/** The hand-over from the forge: sparks that rise out of Skills and become feathers. */
const SPARKS = (() => {
  const rnd = seeded(11);
  return Array.from({ length: 10 }, (_, i) => ({
    x: 6 + (i / 10) * 88 + rnd() * 6,
    y: 40 + rnd() * 50, // where it starts, as a share of the hand-over layer's height
    size: 26 + rnd() * 26,
    delay: rnd() * 0.9, // s
    dur: 2.2 + rnd() * 1.2, // s
  }));
})();

/** Loose feathers drifting down across the section (CSS, paused off screen). */
const DRIFT = (() => {
  const rnd = seeded(29);
  return Array.from({ length: 8 }, (_, i) => ({
    x: 4 + (i / 8) * 90 + rnd() * 6,
    size: 22 + rnd() * 26,
    dur: 16 + rnd() * 12,
    delay: -rnd() * 28,
  }));
})();

/**
 * Contact: Hermes (BRIEF-v2 section 10.4), on the blue ground that runs on
 * into the footer. The ground's top edge is a fringe of feathers; the sparks
 * from the forge rise across it and turn into Hermes's feathers (section
 * 4.1), the one big change of colour at the end of the page. Hermes himself
 * crosses the scene on a diagonal as it scrolls in.
 *
 * Two columns of addresses, one form, and the 30-minute calendar, always open.
 * The motion is transforms and opacity only, most of it CSS animations the
 * compositor runs (contact-motion.ts starts them and scrubs Hermes and the
 * fringe); under reduced motion everything rests in place.
 */
export function Wings() {
  const s = sections.contact;
  return (
    <section id={s.id} className="section wings" data-ground="blue" aria-labelledby={`${s.id}-title`}>
      <div className="wings-edge" aria-hidden="true" />
      <div className="wings-handover" aria-hidden="true">
        {SPARKS.map((p, i) => (
          <span
            key={i}
            className="wings-spark"
            style={
              {
                "--x": `${p.x.toFixed(1)}%`,
                "--y": `${p.y.toFixed(1)}%`,
                "--size": `${p.size.toFixed(0)}px`,
                "--delay": `${p.delay.toFixed(2)}s`,
                "--dur": `${p.dur.toFixed(2)}s`,
              } as CSSProperties
            }
          >
            <span className="wings-spark-rise">
              <i className="wings-spark-ember" />
              <span className="wings-spark-feather">
                <Feather />
              </span>
            </span>
          </span>
        ))}
      </div>
      <GroundContours />

      <div className="wings-sky" aria-hidden="true">
        <div className="wings-hermes">
          <Art id="hermes" decorative className="wings-hermes-art" />
        </div>
        <div className="wings-drift">
          {DRIFT.map((d, i) => (
            <span
              key={i}
              className="wings-drift-feather"
              style={
                {
                  "--x": `${d.x.toFixed(1)}%`,
                  "--size": `${d.size.toFixed(0)}px`,
                  "--dur": `${d.dur.toFixed(1)}s`,
                  "--delay": `${d.delay.toFixed(1)}s`,
                } as CSSProperties
              }
            >
              <Feather />
            </span>
          ))}
        </div>
      </div>

      <div className="wings-body">
        <h2 id={`${s.id}-title`} className="t-display wings-title">
          {s.title}
        </h2>

        <div className="wings-doors">
          <div className="wings-door">
            <h3 className="wings-door-title">{contact.personal.heading}</h3>
            <ul className="wings-door-links">
              <li>
                <CopyEmail email={contact.personal.email} />
              </li>
              <li>
                <a className="link tap gap-1" href={profile.links.linkedin} rel="noopener" target="_blank">
                  LinkedIn <ArrowUpRight />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a className="link tap gap-1" href={profile.links.github} rel="noopener" target="_blank">
                  GitHub <ArrowUpRight />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a className="link wings-cv" href={profile.cv} download>
                  Download CV (PDF)
                </a>
              </li>
            </ul>
          </div>
          <div className="wings-door">
            <h3 className="wings-door-title">{contact.projects.heading}</h3>
            <ul className="wings-door-links">
              <li>
                <CopyEmail email={contact.projects.email} />
              </li>
              <li>
                <a className="link tap gap-1" href={contact.projects.site.href} rel="noopener" target="_blank">
                  {contact.projects.site.label} <ArrowUpRight />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="wings-desk">
          <div className="wings-write">
            <h3 className="wings-part-title">Send a message</h3>
            <ContactForm />
          </div>
          <div id="book" className="wings-book" tabIndex={-1}>
            <h3 className="wings-part-title">Book a call</h3>
            <CalInline calLink={contact.calLink} fallbackHref={profile.links.cal} />
          </div>
        </div>
      </div>
    </section>
  );
}
