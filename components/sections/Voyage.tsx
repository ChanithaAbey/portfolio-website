import { experienceSteps } from "@/content/experience";
import { sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GroundContours } from "@/components/poster/GroundContours";

export function Voyage() {
  const s = sections.experience;
  return (
    // Always a full blue section (BRIEF-v2.1 section 3); the labyrinth's daylight settles into this ground.
    <section id={s.id} className="section voyage" data-ground="blue" aria-labelledby={`${s.id}-title`}>
      <GroundContours />
      <div className="wrap">
        <SectionHeader id={s.id} title={s.title} />
        <ol className="mt-16 space-y-10">
          {experienceSteps.map((e) => (
            <li key={e.id} className="port">
              <h3 className="t-h3">{e.title}</h3>
              <p className="t-label text-meta mt-1">
                {e.org} · {e.dates}
              </p>
              <ul className="mt-2 space-y-1">
                {e.lines.map((l) => (
                  <li key={l.text} className="t-small measure">
                    {l.text}{" "}
                    {l.href ? (
                      <a className="link" href={l.href} rel="noopener" target="_blank">
                        {l.linkLabel}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
