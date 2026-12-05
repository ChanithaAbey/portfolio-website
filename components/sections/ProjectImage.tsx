import "server-only";
import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { Project } from "@/content/projects";
import { Reveal } from "@/components/effects/Reveal";

const exists = (p: string) => {
  try {
    return fs.statSync(path.join(process.cwd(), "public", p)).isFile();
  } catch {
    return false;
  }
};

/** Thin drafting lines over the image: a circle, guide lines and centre marks (1 px cobalt at 40%). */
function Drafting() {
  return (
    <svg className="drafting" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
      <g vectorEffect="non-scaling-stroke">
        <ellipse cx="104" cy="46" rx="30" ry="30" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1="46" x2="160" y2="46" vectorEffect="non-scaling-stroke" />
        <line x1="104" y1="0" x2="104" y2="100" vectorEffect="non-scaling-stroke" />
        <line x1="12" y1="88" x2="148" y2="8" vectorEffect="non-scaling-stroke" />
        <path d="M6 6 h8 M6 6 v8 M154 94 h-8 M154 94 v-8" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/**
 * Project image: dithered two-tone by default (Floyd-Steinberg, or duotone where
 * a face is present), with a cursor-following circle that reveals full colour.
 * Falls back to a typographic placeholder until the generated files exist.
 */
export function ProjectImage({ project, priority = false }: { project: Project; priority?: boolean }) {
  const { cover, slug, name } = project;
  const base = `/images/generated/projects/${slug}`;
  // Dithers are PNG; duotones (covers showing a face) are JPG.
  const ext = exists(`${base}-day.jpg`) ? "jpg" : "png";
  const day = `${base}-day.${ext}`;
  const night = `${base}-night.${ext}`;
  const hasTreated = exists(day) && exists(night);

  if (!exists(cover.src)) {
    // TODO(chanitha): supply public/images/projects/<slug>.png to replace the placeholder.
    return (
      <div className="project-img project-placeholder" aria-hidden="true">
        <span className="t-display-sm">{name}</span>
        <Drafting />
      </div>
    );
  }

  // No aspect-ratio here: the reveal is absolutely positioned and must fill the frame.
  const vars = { "--art-day": `url("${day}")`, "--art-night": `url("${night}")` } as CSSProperties;

  return (
    <div className="project-img">
      <Reveal className="project-reveal" style={vars} a11y={{ role: "img", "aria-label": cover.alt }} lazy={!priority}>
        <span className="art-layer project-full">
          <Image src={cover.src} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className="object-cover object-left-top" priority={priority} />
        </span>
        {hasTreated ? <span className={`art-layer art-top reveal-top ${cover.hasFace ? "is-duotone" : ""}`} /> : null}
      </Reveal>
      <Drafting />
      <p className="t-label text-meta project-fig">FIG. / {cover.caption}</p>
    </div>
  );
}
