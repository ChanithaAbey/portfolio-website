import { bio, sections } from "@/content/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Art } from "@/components/effects/Art";
import { FlutedGlass } from "@/components/effects/FlutedGlass";
import { PhotoPlate } from "@/components/effects/PhotoPlate";
import { getPhoto } from "@/lib/photos";
import { Sparkle } from "@/components/ui/Sparkle";

export function Origin() {
  const s = sections.about;
  const portrait = getPhoto("portrait");
  const desk = getPhoto("desk-setup");

  return (
    <section id={s.id} className="section origin" aria-labelledby={`${s.id}-title`} tabIndex={-1}>
      <div className="wrap">
        <SectionHeader {...s} />
        <div className="grid-12 origin-grid mt-16">
          <div className="origin-left">
            <div className="origin-athena" data-parallax="0.92" aria-hidden="true">
              <Art id="athena" mode="dither" decorative />
            </div>
            <div className="origin-coin" data-drift aria-hidden="true">
              <Art id="owl-coin" mode="dither" decorative />
            </div>
            {portrait ? (
              <figure className="plate origin-portrait">
                <FlutedGlass day={portrait.day} night={portrait.night} alt={portrait.alt} width={portrait.width} height={portrait.height} />
                <figcaption className="t-label text-meta mt-2">FIG. 01 / {portrait.caption}</figcaption>
              </figure>
            ) : (
              // TODO(chanitha): set consent: true for "portrait" in content/photos.ts to show the portrait.
              <div className="origin-portrait portrait-placeholder" aria-hidden="true">
                <Sparkle className="w-10 h-10 text-accent" />
                <span className="t-label text-meta">FIG. 01 / Portrait</span>
              </div>
            )}
          </div>

          <div className="origin-right">
            <div className="t-body measure space-y-5">
              <p>{bio.paragraphs[0]}</p>
              <p>
                {bio.paragraphs[1]} <span data-words>{bio.lastSentence}</span>
              </p>
            </div>
            <dl className="ruled facts-row mt-12">
              {bio.facts.map((f) => (
                <div key={f.label} className="p-5">
                  <dt className="t-label text-meta">{f.label}</dt>
                  <dd className="mt-2 t-small">{f.value}</dd>
                </div>
              ))}
            </dl>
            {desk ? <PhotoPlate photo={desk} fig="02" className="mt-8 max-w-sm" /> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
