import type { Metadata } from "next";
import { profile, profileFacts, sameAs, sections, seo, undergraduateRole } from "@/content/profile";
import { memberOrganisations } from "@/content/certifications";
import { schools } from "@/content/education";
import { opti5Name } from "@/content/experience";
import { feats } from "@/content/feats";
import { ieeeStudentBranch } from "@/content/leadership";
import { portrait, portraitCrops } from "@/content/photos";
import type { Project } from "@/content/projects";
import { profileSkills } from "@/content/skills";

export const SITE_URL = profile.url;

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: seo.title, template: `%s · ${profile.name}` },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
};

const pngCard = { width: 1200, height: 630, type: "image/png" };

/** Drawn once by scripts/make-og.mts: a JPEG keeps the portrait card under WhatsApp's size limit. */
const siteCard = {
  width: 1200,
  height: 630,
  type: "image/jpeg",
  url: `${SITE_URL}/og/chanitha-abeygunawardena.jpg`,
  alt: `${profile.name}: portrait and name in marble lettering on cobalt.`,
};

export function projectCard(slug: string, name: string) {
  return {
    ...pngCard,
    url: `${SITE_URL}/work/${slug}/opengraph-image`,
    alt: `${name} case study card with ${profile.name} in marble lettering on cobalt.`,
  };
}

function socialMetadata(title: string, description: string, url: string, image: typeof siteCard) {
  return {
    openGraph: { title, description, url, siteName: profile.name, locale: "en_GB", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  } satisfies Pick<Metadata, "openGraph" | "twitter">;
}

const homeSocial = socialMetadata(seo.title, seo.description, SITE_URL, siteCard);
const portraitSocial = portraitCrops.map(({ path, width, height }) => ({
  url: `${SITE_URL}${path}`,
  width,
  height,
  type: "image/jpeg",
  alt: portrait.alt,
}));

export const homeMetadata: Metadata = {
  description: seo.description,
  alternates: { canonical: SITE_URL },
  ...homeSocial,
  openGraph: {
    ...homeSocial.openGraph,
    images: portrait.consent ? [siteCard, ...portraitSocial] : [siteCard],
    type: "profile",
    firstName: profile.firstName,
    lastName: profile.lastName,
  },
};

export function pageMetadata({
  title,
  description,
  path,
  project,
}: {
  title: string;
  description: string;
  path?: string;
  project?: { slug: string; name: string };
}): Metadata {
  const url = `${SITE_URL}${path ?? ""}`;
  const image = project ? projectCard(project.slug, project.name) : siteCard;
  const social = socialMetadata(`${title} · ${profile.name}`, description, url, image);
  return {
    title,
    description,
    alternates: path ? { canonical: url } : undefined,
    ...social,
    openGraph: { ...social.openGraph, type: project ? "article" : "website" },
  };
}

const website = { "@id": `${SITE_URL}/#website` };
const person = { "@id": `${SITE_URL}/#person` };
const opti5 = { "@id": `${SITE_URL}/#opti5` };

export type SeoGraph = {
  "@context": "https://schema.org";
  "@graph": Record<string, unknown>[];
};

function graph(...nodes: SeoGraph["@graph"]): SeoGraph {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function profileGraph() {
  const westminster = { "@type": "CollegeOrUniversity", ...schools.westminster };
  const iit = { "@type": "CollegeOrUniversity", ...schools.iit };
  const { middleName, nationality, description, dateCreated, dateModified } = profileFacts;

  return graph(
    {
      ...website,
      "@type": "WebSite",
      name: profile.name,
      alternateName: [profile.shortName, new URL(SITE_URL).hostname],
      url: SITE_URL,
      inLanguage: "en-GB",
      publisher: person,
    },
    {
      "@id": `${SITE_URL}/#profile`,
      "@type": "ProfilePage",
      url: SITE_URL,
      name: profile.name,
      mainEntity: person,
      isPartOf: website,
      dateCreated,
      dateModified,
    },
    {
      ...person,
      "@type": "Person",
      name: profile.name,
      alternateName: [profile.shortName, `${profile.firstName} ${middleName}`, `${profile.firstName} ${middleName} ${profile.lastName}`],
      givenName: profile.firstName,
      additionalName: middleName,
      familyName: profile.lastName,
      description,
      jobTitle: undergraduateRole,
      worksFor: opti5,
      image: portrait.consent ? portraitSocial.map(({ url, width, height }) => ({
        "@type": "ImageObject",
        contentUrl: url,
        width,
        height,
      })) : undefined,
      url: SITE_URL,
      email: `mailto:${profile.email}`,
      nationality: { "@type": "Country", name: nationality },
      homeLocation: { "@type": "Place", name: profile.location },
      affiliation: [westminster, iit, { "@type": "Organization", name: ieeeStudentBranch }],
      alumniOf: [{ "@type": "HighSchool", ...schools.lyceum }, iit],
      memberOf: Object.values(memberOrganisations).map((name) => ({ "@type": "Organization", name })),
      award: feats.flatMap(({ awards }) => awards ?? []),
      knowsAbout: profileSkills,
      sameAs,
    },
    {
      ...opti5,
      "@type": "Organization",
      name: opti5Name,
      url: profile.links.opti5,
      founder: person,
    },
  );
}

function breadcrumbs(url: string, ...trail: { name: string; url: string }[]) {
  return {
    "@id": `${url}#breadcrumbs`,
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", url: SITE_URL }, ...trail].map(({ name, url }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: url,
    })),
  };
}

export function webPageGraph(name: string, path: "/cv" | "/privacy") {
  const url = `${SITE_URL}${path}`;
  const breadcrumb = breadcrumbs(url, { name, url });
  return graph(
    {
      "@id": `${url}#page`,
      "@type": "WebPage",
      name,
      url,
      isPartOf: website,
      about: path === "/cv" ? person : undefined,
      breadcrumb: { "@id": breadcrumb["@id"] },
    },
    breadcrumb,
  );
}

type CaseDates = { description: string; datePublished: string; dateModified: string };

export function caseStudyGraph(project: Project, { description, datePublished, dateModified }: CaseDates) {
  const url = `${SITE_URL}/work/${project.slug}`;
  const software = { "@id": `${url}#software` };
  const card = projectCard(project.slug, project.name);
  const source = project.links.find(({ label }) => label === "Code" || label === "PR");
  const live = project.links.find(({ label }) => label === "Live");
  const breadcrumb = breadcrumbs(url, { name: sections.projects.title, url: `${SITE_URL}/#${sections.projects.id}` }, { name: project.name, url });

  return graph(
    {
      "@id": `${url}#article`,
      "@type": "TechArticle",
      url,
      isPartOf: website,
      headline: `${project.name}: case study`,
      description,
      image: { "@type": "ImageObject", contentUrl: card.url, width: card.width, height: card.height },
      author: person,
      publisher: person,
      about: software,
      datePublished,
      dateModified,
    },
    { ...person, "@type": "Person", name: profile.name, url: SITE_URL },
    {
      ...software,
      "@type": "SoftwareSourceCode",
      name: project.name,
      url: source?.href ?? live?.href,
      codeRepository: source?.label === "PR" ? new URL("../", source.href).href : source?.href,
    },
    breadcrumb,
  );
}
