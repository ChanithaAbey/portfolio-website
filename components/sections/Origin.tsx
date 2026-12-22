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
 * cobalt panels of one size: the lead, and the portrait, cut out and graded
 * like the statues, its head breaking out over the panel's top edge as her
 * helmet breaks the title. Under them, four short columns in two rows. On a
 * phone the two panels join into one block, the portrait standing on the lead.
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
          <div className="about-me-frame">
            <Art id="portrait-cut" className="about-me-art" />
          </div>
        </div>

        <div className="about-lead" data-about-col>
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
