import "server-only";
import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { Project } from "@/content/projects";

const exists = (p: string) => {
  try {
    return fs.statSync(path.join(process.cwd(), "public", p)).isFile();
  } catch {
    return false;
  }
};

/**
 * Project screenshot in plain colour, at most 360 px wide (BRIEF-v2 section 9).
 * Falls back to a typographic placeholder when the file is missing.
 */
export function ProjectImage({ project, priority = false }: { project: Project; priority?: boolean }) {
  const { cover, name } = project;
  if (!exists(cover.src)) {
    return (
      <div className="project-img project-placeholder" aria-hidden="true">
        <span className="t-display-sm">{name}</span>
      </div>
    );
  }
  return (
    <figure className="project-img">
      <Image src={cover.src} alt={cover.alt} width={720} height={405} sizes="360px" className="h-auto w-full max-w-[360px]" priority={priority} />
      <figcaption className="t-label text-meta project-fig">{cover.caption}</figcaption>
    </figure>
  );
}
