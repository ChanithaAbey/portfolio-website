import { about, sections } from "@/content/profile";
import { Art } from "@/components/effects/Art";
import { Callout } from "@/components/poster/Callout";
import { Panel } from "@/components/poster/Panel";
import { Pedestal } from "@/components/poster/Pedestal";
import { AthenaStage } from "./AthenaStage";

/** Compounds such as "co-founded" never split at their hyphen. */
const whole = (text: string) =>
  text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part));

/**
 * About: Athena (BRIEF-v2 section 6) and Chanitha, two figures on one poster.
 * Athena stands on an Ionic pedestal in front of the title. Beside her, two
 * panels of one size, each the other's inverse, both from Piranesi's etchings of
 * the Greek temples at Paestum (the hand of the bands over Skills and Contact).
 * On the left the portrait, cut out and in its own colour, before a colonnade in
 * a cobalt border, its head breaking out over the top edge as her helmet breaks
 * the title. On the right the lead, on cobalt inside a temple front: a column on
 * each side, the entablature over it, the steps below. Under them, four short
 * columns in two rows. On a phone the portrait becomes a bust on a plinth: the
 * entablature is the ledge it stands on, and the lead the inscription.
 * A neutral ground (BRIEF-v2.1 section 3): paper by day, black by night.
 */
export function Origin() {
  const s = sections.about;
  return (
    <section id={s.id} className="section about" data-ground="neutral" aria-labelledby={`${s.id}-title`} tabIndex={-1}>
      <div className="wrap about-stage">
        <h2 id={`${s.id}-title`} className="t-display about-title">
          {s.title}
        </h2>

        <div className="about-figure">
          <Pedestal statue="athena-scan" figure={<AthenaStage />} width={360} column={1.05} className="about-pedestal" />
        </div>

        <div className="about-me" data-about-col>
          <Art id="paestum-colonnade" decorative className="about-me-scene" />
          <div className="about-me-frame">
            <Art id="portrait-cut" className="about-me-art" />
          </div>
        </div>

        <div className="about-lead" data-about-col>
          <Art id="paestum-temple" decorative className="about-lead-temple" />
          <Panel className="about-panel">
            <p className="t-body about-lead-text">{whole(about.lead)}</p>
          </Panel>
        </div>

        {about.columns.map((c) => (
          <div key={c.heading} className="about-col" data-about-col>
            <Callout heading={c.heading}>
              <p>{whole(c.body)}</p>
            </Callout>
          </div>
        ))}
      </div>
    </section>
  );
}
