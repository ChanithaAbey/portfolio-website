import { feats } from "@/content/feats";
import { sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Feats() {
  const s = sections.achievements;
  return (
    <section id={s.id} className="section feats" aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <SectionHeader id={s.id} title={s.title} />
        <ol className="mt-16 space-y-12" role="list">
          {feats.map((f) => (
            <li key={f.id}>
              {f.numeral ? <p className="t-numeral feat-figure">{f.numeral}</p> : null}
              <h3 className="t-h3 mt-2">{f.title}</h3>
              <p className="t-label text-meta mt-2">
                {f.meta} · {f.date}
              </p>
              <ul className="mt-3 space-y-1">
                {f.bullets.map((b) => (
                  <li key={b} className="t-body measure">
                    {b}
                  </li>
                ))}
              </ul>
              {f.letter ? (
                <a className="link t-small mt-2" href={f.letter.href}>
                  {f.letter.label}
                </a>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
