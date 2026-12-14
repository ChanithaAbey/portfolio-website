import type { Metadata } from "next";
import { profile, seo } from "@/content/profile";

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

const siteCard = {
  ...pngCard,
  url: `${SITE_URL}/opengraph-image`,
  alt: `${profile.name}, software engineer. The name in marble lettering on cobalt with a four-point sparkle.`,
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

export const homeMetadata: Metadata = {
  description: seo.description,
  alternates: { canonical: SITE_URL },
  ...homeSocial,
  openGraph: {
    ...homeSocial.openGraph,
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
