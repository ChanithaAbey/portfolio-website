import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { photos } from "@/content/photos";
import { privacyUpdated } from "@/content/privacy";
import { profileFacts } from "@/content/profile";
import { loadCaseStudy } from "@/lib/case-studies";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const portrait = photos.find(({ id, consent }) => id === "portrait" && consent);
  const caseStudies = await Promise.all(projects.map(({ slug }) => loadCaseStudy(slug)));
  return [
    { url: SITE_URL, lastModified: profileFacts.dateModified, images: portrait ? [`${SITE_URL}${portrait.file}`] : undefined },
    { url: `${SITE_URL}/cv`, lastModified: profileFacts.dateModified },
    { url: `${SITE_URL}/privacy`, lastModified: privacyUpdated },
    ...caseStudies.filter((study) => study !== null).map(({ project, frontmatter }) => ({
      url: `${SITE_URL}/work/${project.slug}`,
      lastModified: frontmatter.dateModified,
    })),
  ];
}
