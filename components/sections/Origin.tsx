import { about, sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Origin() {
  const s = sections.about;
  return (
    <section id={s.id} className="section origin" aria-labelledby={`${s.id}-title`} tabIndex={-1}>
      <div className="wrap">
        <SectionHeader id={s.id} title={s.title} />
        <p className="t-serif mt-10 measure">{about.lead}</p>
        <div className="grid gap-8 mt-10 md:grid-cols-2">
          {about.columns.map((c) => (
            <div key={c.heading}>
              <h3 className="t-label">{c.heading}</h3>
              <p className="t-body mt-2 measure">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
