import fs from "node:fs";
import path from "node:path";
import { skills } from "@/content/skills";
import { sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AsciiBust } from "@/components/effects/AsciiBust";

function readAscii(): string | null {
  try {
    return fs.readFileSync(path.join(process.cwd(), "content", "ascii-apollo.txt"), "utf8");
  } catch {
    return null;
  }
}

export function Instruments() {
  const s = sections.skills;
  const ascii = readAscii();
  return (
    <section id={s.id} className="section instruments" aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <SectionHeader {...s} />
        <div className="skills-grid ruled mt-16">
          {ascii ? (
            <figure className="skills-ascii">
              <AsciiBust art={ascii} />
              <figcaption className="sr-only">
                A bust of Apollo drawn in ASCII characters taken from the source code of Chanitha&apos;s QuantLib fix.
              </figcaption>
              <p className="t-label text-meta skills-ascii-cap" aria-hidden="true">
                FIG. 20 / Apollo, set in QuantLib source
              </p>
            </figure>
          ) : null}
          {skills.map((g) => (
            <div key={g.label} className="skills-cell">
              <h3 className="t-label text-meta">
                <span className="sr-only">{g.label}</span>
                <span aria-hidden="true" data-scramble>
                  {g.label}
                </span>
              </h3>
              <ul className="mt-4 skills-list">
                {g.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
