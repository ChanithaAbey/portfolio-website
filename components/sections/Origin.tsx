import { about, profile, sections } from "@/content/profile";
import { Art } from "@/components/effects/Art";
import { MeanderBorder } from "@/components/meander/Meander";
import { Callout } from "@/components/poster/Callout";
import { Panel } from "@/components/poster/Panel";
import { Pedestal } from "@/components/poster/Pedestal";
import { AthenaStage } from "./AthenaStage";

/** Compounds such as "co-founder" never split at their hyphen. */
const whole = (text: string, longest = Infinity) =>
  text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className={part.length > longest ? "hyphens-manual" : "whitespace-nowrap"}>
        {part}
      </span>
    ) : (
      part
    ),
  );

/** In justified text a long one ("edge-computing") may, but nowhere else: held whole, it stretches the line above. */
const justified = (text: string) => whole(text, 11);

/**
 * About: Athena (BRIEF-v2 section 6) and Chanitha, two figures on one poster.
 * Athena stands on an Ionic pedestal in front of the title. Beside her, two
 * cobalt panels of one size: the portrait on the left, cut out and in its own
 * colour, its head breaking out over the panel's top edge as her helmet breaks
 * the title, and his own words on the right. Under them a summary, one paragraph
 * to a side, then four short columns in two rows. On a phone the portrait becomes
 * a bust on a plinth: a ledge with a Greek key under it, then the quote, as the
 * inscription.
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
          <div className="about-ledge" aria-hidden="true">
            <MeanderBorder periods={20} still className="about-ledge-key" />
          </div>
          <Panel className="about-panel">
            <figure className="about-quote">
              <blockquote>
                <p>{whole(about.quote)}</p>
              </blockquote>
              <figcaption className="sr-only">{profile.name}</figcaption>
            </figure>
          </Panel>
        </div>

        {about.summary.map((text) => (
          <p key={text} className="t-book about-summary" data-about-col>
            {justified(text)}
          </p>
        ))}

        {about.columns.map((c) => (
          <div key={c.heading} className="about-col" data-about-col>
            <Callout heading={c.heading}>
              <p>{justified(c.body)}</p>
            </Callout>
          </div>
        ))}
      </div>
    </section>
  );
}
