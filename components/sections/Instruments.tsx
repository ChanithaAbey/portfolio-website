import { skills } from "@/content/skills";
import { certifications } from "@/content/certifications";
import { sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Instruments() {
  const s = sections.skills;
  return (
    <section id={s.id} className="section instruments" aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <SectionHeader id={s.id} title={s.title} />
        <div className="grid gap-8 mt-16 md:grid-cols-3">
          {skills.map((g) => (
            <div key={g.label}>
              <h3 className="t-label">{g.label}</h3>
              <p className="t-small mt-3">{g.items.join(" · ")}</p>
            </div>
          ))}
        </div>
        <ul className="mt-12 space-y-1">
          {certifications.map((c) => (
            <li key={c.name} className="t-label text-meta">
              {c.name}, {c.year}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
