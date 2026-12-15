import Image from "next/image";
import type { CSSProperties } from "react";
import { otherProjects, projects, wallOf, type ProjectImage } from "@/content/projects";
import { sections } from "@/content/profile";
import { GroundContours } from "@/components/poster/GroundContours";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { cretanD, cretanLane } from "@/lib/cretan";
import { SCRIPT_VH, TURNS } from "@/lib/labyrinth";
import { meanderBorder } from "@/lib/meander";
import { CaseLink } from "./CaseLink";
import { LabyrinthStage } from "./LabyrinthStage";
import { ProjectsList } from "./ProjectsList";

/** A screenshot pinned to the wall: a print in its real colours, at most 360 px wide. */
function Shot({ image, width, slot }: { image: ProjectImage; width: number; slot: number }) {
  const w = Math.min(width, 360);
  const h = Math.round((w * image.height) / image.width);
  return (
    <figure className="print lab-shot" data-slot={slot} data-tall={image.width / image.height < 0.9 ? "" : undefined} style={{ width: `min(${w + 16}px, 100%)` }}>
      <Image src={image.src} alt={image.alt} width={w * 2} height={h * 2} sizes={`${w}px`} className="print-img" />
      <figcaption className="print-cap">{image.caption}</figcaption>
    </figure>
  );
}

/** An empty print, holding the place of a photo still to come. */
function EmptyPrint({ slot, width = 260 }: { slot: number; width?: number }) {
  return (
    <figure className="print lab-shot lab-shot-empty" data-slot={slot} aria-hidden="true" style={{ width: `min(${width + 16}px, 100%)` }}>
      <span className="lab-shot-blank" />
      <span className="print-cap">&nbsp;</span>
    </figure>
  );
}

/** Wide screenshots print larger than tall ones. */
const shotWidth = (img: ProjectImage, k: number) => (img.width / img.height < 0.9 ? 170 : k === 0 ? 300 : 260);

/** A running Greek key, for the lintel and the doors' middle rail. */
function Meander({ periods, className }: { periods: number; className: string }) {
  const { d, width, height } = meanderBorder(periods, 3, 1, 1);
  return (
    <svg className={className} viewBox={`0 0 ${width + 2} ${height + 2}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

/**
 * What is painted across both doors: the grain, the rail, the title, the
 * labyrinth medallion and the call to enter. Each leaf carries the whole face
 * and shows its own half, so when the doors part the title and the medallion
 * split down the middle.
 */
function DoorFace() {
  const R = 100;
  return (
    <div className="door-face">
      <span className="door-grain" />
      <span className="door-rail">
        <Meander periods={40} className="door-rail-key" />
      </span>
      <span className="door-title">Projects</span>
      <span className="door-medallion">
        <svg viewBox="-112 -112 224 224" focusable="false">
          <circle r="111" className="door-medallion-disc" />
          <circle r="105" className="door-medallion-ring" />
          <path d={cretanD(R - 6)} className="door-medallion-path" style={{ strokeWidth: cretanLane(R - 6) * 0.44 }} />
        </svg>
      </span>
      <span className="door-tab">Enter the Labyrinth</span>
      <span className="door-hint">
        Scroll to open
        <svg viewBox="0 0 12 8" focusable="false">
          <path d="M1 1.5 6 6.5 11 1.5" />
        </svg>
      </span>
    </div>
  );
}

/**
 * Projects: the labyrinth (BRIEF-v2 section 8, revised after step 7). With
 * JS, motion and a capable device, a pinned scene about thirteen screens
 * long. Under a stone lintel, two engraved wooden doors carry the title and
 * part on the entrance; the camera walks in and turns five corners, each
 * revealing one project with four prints on the walls, gathers the other
 * projects in the last corridor, and walks out into the light, which settles
 * into Experience's neutral ground (paper by day, obsidian by night). The 3D lives in components/three/LabyrinthScene.tsx
 * and the choreography in lib/labyrinth.ts and LabyrinthStage.tsx. The HTML
 * here is the content: panels stay sharp and selectable over the canvas.
 *
 * Under reduced motion, without WebGL, on slow phones and without JS, the
 * same markup is the 2D version: a corridor drawn in CSS perspective at the
 * top, the panels stacked, the other projects as a grid, and the daylight.
 *
 * Phones (MOBILE_QUERY, lib/motion.ts) get none of it: the labyrinth is not
 * displayed there and its scene never loads, and the section is a plain list
 * of cards instead (ProjectsList.tsx), which nothing else displays.
 */
export function Labyrinth() {
  const s = sections.projects;
  return (
    <section id={s.id} className="section lab" data-ground="stone" aria-labelledby={`${s.id}-title`} style={{ "--lab-vh": SCRIPT_VH } as CSSProperties}>
      {/* The lintel over the gate: the edge between Achievements and the labyrinth. */}
      <div className="lab-lintel" aria-hidden="true">
        <Meander periods={80} className="lab-lintel-key" />
      </div>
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
            <div className="lab-door lab-door-l">
              <div className="lab-door-in" data-ground="neutral">
                <DoorFace />
              </div>
            </div>
            <div className="lab-door lab-door-r">
              <div className="lab-door-in" data-ground="neutral">
                <DoorFace />
              </div>
            </div>
          </div>

          <header className="lab-head">
            <h2 id={`${s.id}-title`} className="t-display lab-title">
              {s.title}
            </h2>
            <p className="lab-kicker t-mono">Enter the Labyrinth</p>
          </header>

          <ol className="lab-projects">
            {projects.map((p, i) => (
              <li key={p.slug} className="lab-project" data-project={i} style={{ "--turn": TURNS[i] ?? 1 } as CSSProperties}>
                {/* A cobalt panel, like the reference poster's text blocks. */}
                <article className="lab-panel" data-ground="neutral" aria-labelledby={`lab-${p.slug}`}>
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
                    {(p.cardLinks ?? p.links).map((l) => (
                      <a key={l.href} href={l.href} className="link tap gap-1" rel="noopener" target="_blank">
                        {l.label}
                        <ArrowUpRight />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ))}
                  </div>
                </article>
                {p.slug !== "quantlib" && <div className="lab-shots">
                  {wallOf(p).map((img, k) =>
                    img ? <Shot key={img.src} image={img} width={shotWidth(img, k)} slot={k} /> : <EmptyPrint key={`empty-${k}`} slot={k} />,
                  )}
                </div>}
              </li>
            ))}
          </ol>

          <div className="lab-others">
            <h3 className="t-display lab-others-title">Other projects</h3>
            <ul className="lab-others-list">
              {otherProjects.map((b) => (
                <li
                  key={b.name}
                  className="lab-other"
                  data-ground={b.self ? "blue" : undefined}
                  data-self={b.self ? "" : undefined}
                >
                  {b.meta ? <p className="lab-other-meta t-mono">{b.meta}</p> : null}
                  <h4 className="lab-other-name">{b.name}</h4>
                  <p className="lab-other-line">{b.line}</p>
                  {b.href || b.links ? (
                    <p className="lab-other-links">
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
                          <span key={l.label} className="lab-other-pending tap">
                            {l.label}
                          </span>
                        ),
                      )}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>

          </div>

          {/* Experience's own ground: the colour the daylight settles into (read by the stage, not shown). */}
          <div className="lab-exit" data-ground="neutral" aria-hidden="true">
            <GroundContours />
          </div>
        </div>
      </div>
      {/* The 2D version's way out: light at the end of the corridor, settling into Experience's ground. */}
      <div className="lab-daylight" aria-hidden="true">
        <div className="lab-daylight-sky" data-ground="neutral">
          <GroundContours />
        </div>
      </div>
      {/* Phones: the projects as a list of cards, in place of all of the above. */}
      <ProjectsList />
    </section>
  );
}
