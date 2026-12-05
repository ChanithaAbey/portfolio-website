import { ImageResponse } from "next/og";
import { OgCard, ogFonts } from "@/lib/og";
import { getProject, projects } from "@/content/projects";

export const alt = "Case study card: Chanitha Abeygunawardena in marble lettering on cobalt, with the project name.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const { display, fonts } = await ogFonts();
  return new ImageResponse(
    <OgCard display={display} kicker={project ? `Case study: ${project.name}` : "Case study"} sub={project?.result} />,
    { ...size, fonts },
  );
}
