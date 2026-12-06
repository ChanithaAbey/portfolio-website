import Image from "next/image";
import type { CSSProperties } from "react";
import { projects, smallBuilds, type ProjectImage } from "@/content/projects";
import { sections } from "@/content/profile";
import { Art } from "@/components/effects/Art";
import { GroundContours } from "@/components/poster/GroundContours";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { SCRIPT_VH, TURNS } from "@/lib/labyrinth";
import { CaseLink } from "./CaseLink";
import { LabyrinthStage } from "./LabyrinthStage";

/** A screenshot pinned to the wall: a print in its real colours, at most 360 px wide. */
function Shot({ image, width, slot }: { image: ProjectImage; width: number; slot: number }) {
  const w = Math.min(width, 360);
  const h = Math.round((w * image.height) / image.width);
  return (
    <figure className="print lab-shot" data-slot={slot} style={{ width: `min(${w + 16}px, 100%)` }}>
      <Image src={image.src} alt={image.alt} width={w * 2} height={h * 2} sizes={`${w}px`} className="print-img" />
      <figcaption className="print-cap">{image.caption}</figcaption>
    </figure>
  );
}

/** Wide screenshots print larger than tall ones. */
const shotWidth = (img: ProjectImage, k: number) => (img.width / img.height < 0.9 ? 190 : k === 0 ? 330 : 280);

/**
 * Projects: the labyrinth (BRIEF-v2 section 8). With JS, motion and a capable
 * device, a pinned scene about eight screens long: blue stone doors slide
 * apart on the entrance, the camera walks in and turns five corners, each
 * revealing one project, passes the smaller builds carved on the walls, and
 * meets the Minotaur. The 3D lives in components/three/LabyrinthScene.tsx and
 * the choreography in lib/labyrinth.ts and LabyrinthStage.tsx. The HTML here
 * is the content: panels stay sharp and selectable over the canvas.
 *
 * Under reduced motion, without WebGL, on slow phones and without JS, the
 * same markup is the 2D version: a corridor drawn in CSS perspective at the
 * top, then the panels stacked, the inscriptions and the Minotaur.
 */
export function Labyrinth() {
  const s = sections.projects;
  return (
    <section id={s.id} className="section lab" data-ground="stone" aria-labelledby={`${s.id}-title`} style={{ "--lab-vh": SCRIPT_VH } as CSSProperties}>
      <div className="lab-pin">
        <div className="lab-stage">
          <div className="lab-backdrop" aria-hidden="true">
            <div className="lab-corridor">
              <span className="lab-plane lab-plane-l" />
              <span className="lab-plane lab-plane-r" />
              <span className="lab-plane lab-plane-f" />
              <span className="lab-doorway" />
            </div>
          </div>
          <LabyrinthStage />
          <div className="lab-doors" aria-hidden="true">
            <span className="lab-door lab-door-l" data-ground="blue">
              <GroundContours />
            </span>
            <span className="lab-door lab-door-r" data-ground="blue">
              <GroundContours />
            </span>
          </div>

          <header className="lab-head">
            <h2 id={`${s.id}-title`} className="t-display lab-title">
              {s.title}
            </h2>
          </header>

          <ol className="lab-projects">
            {projects.map((p, i) => {
              const shots = [p.cover, ...p.figures].slice(0, 3);
              return (
                <li key={p.slug} className="lab-project" data-project={i} style={{ "--turn": TURNS[i] ?? 1 } as CSSProperties}>
                  {/* A cobalt panel, like the reference poster's text blocks. */}
                  <article className="lab-panel" data-ground="blue" aria-labelledby={`lab-${p.slug}`}>
                    <p className="lab-step t-mono" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                    </p>
                    <h3 id={`lab-${p.slug}`} className="t-display lab-name">
                      {p.name}
                    </h3>
                    <p className="lab-meta t-mono">{p.meta}</p>
                    <p className="lab-desc t-book">{p.description}</p>
                    <p className="lab-result">{p.result}</p>
                    <ul className="lab-tags" aria-label="Stack">
                      {p.stack.map((t) => (
                        <li key={t} className="lab-tag t-mono">
                          {t}
                        </li>
                      ))}
                    </ul>
                    <div className="lab-links">
                      <CaseLink href={`/work/${p.slug}`} label={`Case study: ${p.name}`}>
                        Case study
                        <ArrowRight />
                      </CaseLink>
                      {p.links.map((l) => (
                        <a key={l.href} href={l.href} className="link tap gap-1" rel="noopener" target="_blank">
                          {l.label}
                          <ArrowUpRight />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ))}
                    </div>
                  </article>
                  <div className="lab-shots">
                    {shots.map((img, k) => (
                      <Shot key={img.src} image={img} width={shotWidth(img, k)} slot={k} />
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="lab-inscriptions">
            <h3 className="lab-ins-title t-mono">Smaller builds</h3>
            <ul className="lab-ins-list">
              {smallBuilds.map((b, j) => (
                <li key={b.name} className="lab-ins" data-ins={j} data-side={j % 2 ? "r" : "l"}>
                  <p className="lab-ins-name">{b.name}</p>
                  <p className="lab-ins-line t-book">{b.line}</p>
                  <p className="lab-ins-links">
                    {b.href ? (
                      <a href={b.href} className="link tap gap-1" rel="noopener" target="_blank">
                        Code <ArrowUpRight />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : null}
                    {b.links?.map((l) =>
                      l.href ? (
                        <a key={l.label} href={l.href} className="link tap gap-1" rel="noopener" target="_blank">
                          {l.label} <ArrowUpRight />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ) : (
                        <span key={l.label} className="lab-ins-pending tap">
                          {l.label}
                        </span>
                      ),
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lab-minotaur" aria-hidden="true">
            <Art id="minotaur" decorative />
          </div>
          <div className="lab-flash" aria-hidden="true" />
          <div className="lab-exit" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
