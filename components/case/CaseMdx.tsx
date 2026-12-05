import "server-only";
import Image from "next/image";
import { useId, type ReactNode } from "react";
import type { Project, ProjectImage } from "@/content/projects";
import { getPhoto } from "@/lib/photos";
import { PhotoPlate } from "@/components/effects/PhotoPlate";

/** Editorial figure: the real screenshot in full colour, mono FIG caption. */
export function CaseFigure({ image, n, priority = false }: { image: ProjectImage; n: number; priority?: boolean }) {
  return (
    <figure className="case-figure">
      <div className="case-figure-frame">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 1100px) 1040px, 100vw"
          priority={priority}
          quality={85}
        />
      </div>
      <figcaption className="t-label text-meta mt-3">
        FIG. {n} / {image.caption}
      </figcaption>
    </figure>
  );
}

/**
 * A simple left-to-right diagram in plain SVG: labelled boxes joined by arrows.
 * Wraps into a column on narrow screens (two SVGs, one per orientation).
 */
function FlowSvg({ steps, vertical }: { steps: string[]; vertical: boolean }) {
  const arrow = `arrow-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const boxW = vertical ? 300 : 168;
  const boxH = 72;
  const gap = vertical ? 34 : 40;
  const n = steps.length;
  const W = vertical ? boxW + 4 : n * boxW + (n - 1) * gap + 4;
  const H = vertical ? n * boxH + (n - 1) * gap + 4 : boxH + 4;
  const wrap = (s: string) => {
    // Up to three lines of about 20 characters.
    const words = s.split(" ");
    const lines: string[] = [];
    let cur = "";
    const max = vertical ? 32 : 18;
    for (const w of words) {
      if ((cur + " " + w).trim().length > max && cur) {
        lines.push(cur);
        cur = w;
      } else cur = (cur + " " + w).trim();
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 3);
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`flow-svg ${vertical ? "flow-v" : "flow-h"}`} aria-hidden="true" focusable="false">
      <defs>
        <marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="flow-arrowhead" />
        </marker>
      </defs>
      {steps.map((s, i) => {
        const x = vertical ? 2 : 2 + i * (boxW + gap);
        const y = vertical ? 2 + i * (boxH + gap) : 2;
        const lines = wrap(s);
        return (
          <g key={i}>
            <rect x={x} y={y} width={boxW} height={boxH} className="flow-box" />
            {lines.map((l, j) => (
              <text key={j} x={x + boxW / 2} y={y + boxH / 2 + (j - (lines.length - 1) / 2) * 16 + 4} className="flow-text" textAnchor="middle">
                {l}
              </text>
            ))}
            {i < n - 1 ? (
              vertical ? (
                <line x1={x + boxW / 2} y1={y + boxH} x2={x + boxW / 2} y2={y + boxH + gap - 2} className="flow-line" markerEnd={`url(#${arrow})`} />
              ) : (
                <line x1={x + boxW} y1={y + boxH / 2} x2={x + boxW + gap - 2} y2={y + boxH / 2} className="flow-line" markerEnd={`url(#${arrow})`} />
              )
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function Flow({ steps, caption, n }: { steps: string[]; caption: string; n: number }) {
  return (
    <figure className="case-flow">
      <div className="case-flow-frame">
        <FlowSvg steps={steps} vertical={false} />
        <FlowSvg steps={steps} vertical />
      </div>
      <ol className="sr-only">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <figcaption className="t-label text-meta mt-3">
        FIG. {n} / {caption}
      </figcaption>
    </figure>
  );
}

/** Placeholder left for Chanitha; visible on purpose so it is not forgotten. */
export function Todo({ children }: { children: ReactNode }) {
  return (
    <p className="case-todo">
      <span className="t-label">TODO(chanitha)</span> {children}
    </p>
  );
}

/** MDX components bound to one project, so figures can be referenced by index. */
export function caseComponents(project: Project) {
  return {
    Figure: ({ i, n }: { i: number; n: number }) => {
      const image = project.figures[i];
      return image ? <CaseFigure image={image} n={n} /> : null;
    },
    /** A personal photo, shown only when consent is recorded in content/photos.ts. */
    Photo: ({ id, n }: { id: string; n: number }) => {
      const photo = getPhoto(id);
      return photo ? <PhotoPlate photo={photo} fig={String(n)} className="case-photo" sizes="(min-width: 900px) 680px, 100vw" /> : null;
    },
    Flow,
    Todo,
  };
}
