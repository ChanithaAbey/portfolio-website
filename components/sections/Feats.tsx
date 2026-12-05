import Image from "next/image";
import { archivePlate, feats, featsAlso } from "@/content/feats";
import { proofDocs, sections } from "@/content/profile";
import { press } from "@/content/press";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Art } from "@/components/effects/Art";
import { PhotoPlate } from "@/components/effects/PhotoPlate";
import { LightboxTrigger } from "@/components/effects/Lightbox";
import { Sparkle } from "@/components/ui/Sparkle";
import { getPhoto, getPhotos } from "@/lib/photos";
import { FeatCard } from "./FeatCard";

const EVIDENCE_SIZE: Record<string, [number, number]> = {
  "/images/ieeextreme-ranking.png": [1280, 480],
  "/images/ieeextreme-certificate.jpg": [569, 800],
  "/images/cursor-medal.jpg": [800, 1200],
  "/images/seamo-merit-certificate.jpg": [1163, 780],
  "/images/seamo-certificates.jpg": [1280, 959],
};

export function Feats() {
  const s = sections.feats;
  const plate = getPhotos(archivePlate);

  return (
    <section id={s.id} className="section feats" aria-labelledby={`${s.id}-title`}>
      <div className="wrap">
        <SectionHeader {...s} />

        <div className="archive mt-16">
          {plate.length ? (
            <div className={`archive-plate archive-n${Math.min(plate.length, 6)}`}>
              {plate.map((p, i) => (
                <PhotoPlate
                  key={p.id}
                  photo={p}
                  fig={String(i + 2).padStart(2, "0")}
                  className={i === 0 ? "archive-lead" : ""}
                  sizes="(min-width: 900px) 30vw, 50vw"
                  aspect={i === 0 ? "4 / 3" : "1 / 1"}
                />
              ))}
            </div>
          ) : null}
          <div className={`archive-nike ${plate.length ? "" : "is-alone"}`} data-parallax="1.06" aria-hidden={plate.length ? undefined : true}>
            <Art id="nike" mode="dither" reveal />
          </div>
        </div>

        {/* Press scraps render only if real clippings exist. */}
        {press.length ? (
          <div className="press" aria-label="Press">
            {press.map((p) => (
              <Image key={p.file} src={p.file} alt={p.alt} width={240} height={320} className="press-scrap" />
            ))}
          </div>
        ) : null}

        <ul className="feat-grid mt-16" role="list">
          {feats.map((f) => {
            const photo = getPhoto(f.photo);
            return (
              <li key={f.id}>
                <FeatCard figure={f.figure} count={f.countTo} statement={f.statement} source={f.source}>
                  <p className="t-small measure">{f.details}</p>
                  {photo ? <PhotoPlate photo={photo} fig="" sizes="(min-width: 900px) 25vw, 90vw" className="mt-4" /> : null}
                  {f.evidence?.length ? (
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                      {f.evidence.map((e) => {
                        const [w, h] = EVIDENCE_SIZE[e.file] ?? [1200, 900];
                        return (
                          <LightboxTrigger
                            key={e.file}
                            label=""
                            className="link t-small evidence-link"
                            image={{ src: e.file, alt: e.label, caption: `Evidence / ${e.label}`, width: w, height: h }}
                          >
                            Evidence: {e.label}
                          </LightboxTrigger>
                        );
                      })}
                    </div>
                  ) : null}
                </FeatCard>
              </li>
            );
          })}
        </ul>

        <p className="t-body mt-10 flex flex-wrap items-center gap-x-3 gap-y-1">
          <Sparkle className="w-3 h-3 text-accent" />
          <span>{featsAlso.text}</span>
          <a className="link t-small" href={proofDocs.deansList.href}>
            {proofDocs.deansList.label}
          </a>
          <a className="link t-small" href={proofDocs.scholarship.href}>
            {proofDocs.scholarship.label}
          </a>
        </p>
      </div>
    </section>
  );
}
