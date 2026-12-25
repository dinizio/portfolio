import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const SITE_NAME = "Mateo Aleman";
export const HOME_TITLE = "Mateo Aleman — Software Engineering Portfolio";
export const HOME_DESCRIPTION =
  "Personal portfolio and blog of Mateo Aleman, a Software Engineering student at UPC interested in low-level programming, Rust, operating systems, and software architecture.";

export const AUTHOR = {
  name: "Mateo Aleman",
  username: "dinizio",
  handle: "@dinizio",
  github: "https://github.com/dinizio",
};

export function absoluteUrl(path: string, base: URL | undefined = getSiteUrl()): string | undefined {
  if (!base) return undefined;
  try {
    return new URL(path, base).toString();
  } catch {
    return undefined;
  }
}

export function toIsoDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function buildOgImageUrl(
  title: string,
  description?: string,
  base: URL | undefined = getSiteUrl(),
): string | undefined {
  if (!base) return undefined;
  const url = new URL("/og", base);
  url.searchParams.set("title", title.slice(0, 100));
  if (description) url.searchParams.set("description", description.slice(0, 160));
  return url.toString();
}

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  keywords?: string[];
  leadingImage?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  type = "website",
  publishedTime,
  modifiedTime,
  keywords,
  leadingImage,
}: PageMetadataInput): Metadata {
  const base = getSiteUrl();
  const canonical = absoluteUrl(path, base);
  const generatedImage = buildOgImageUrl(title, description, base);
  const image = leadingImage || generatedImage;
  const aboutUrl = absoluteUrl("/about", base);
  const feedUrl = absoluteUrl("/feed.xml", base);

  const imageField = leadingImage
    ? { url: leadingImage, alt: title }
    : generatedImage
      ? { url: generatedImage, width: 1200, height: 630, alt: title }
      : undefined;

  const openGraph: NonNullable<Metadata["openGraph"]> = {
    type,
    siteName: SITE_NAME,
    locale: "en_US",
    title,
    description,
    ...(canonical ? { url: canonical } : {}),
    ...(imageField ? { images: [imageField] } : {}),
  };

  if (type === "article") {
    const article = openGraph as Extract<NonNullable<Metadata["openGraph"]>, { type: "article" }>;
    if (publishedTime) article.publishedTime = publishedTime;
    if (modifiedTime) article.modifiedTime = modifiedTime;
    if (aboutUrl) article.authors = [aboutUrl];
  }

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    ...(canonical
      ? {
          alternates: {
            canonical,
            ...(feedUrl ? { types: { "application/rss+xml": feedUrl } } : {}),
          },
        }
      : {}),
    openGraph,
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

function personNode(base: URL | undefined = getSiteUrl()) {
  const profileUrl = absoluteUrl("/about", base);
  return {
    "@type": "Person",
    ...(profileUrl ? { "@id": `${profileUrl}#person` } : {}),
    name: AUTHOR.name,
    alternateName:
      AUTHOR.handle.replace(/^@/, "").toLowerCase() === AUTHOR.username.toLowerCase()
        ? [AUTHOR.username]
        : [AUTHOR.username, AUTHOR.handle],
    ...(profileUrl ? { url: profileUrl } : {}),
    sameAs: [AUTHOR.github],
    jobTitle: "Software Engineering Student",
    description:
      "Software Engineering student at UPC interested in low-level programming, operating systems, and software architecture.",
    knowsAbout: [
      "Software Engineering",
      "Rust",
      "Operating Systems",
      "Software Architecture",
      "Linux",
      "Domain-Driven Design",
    ],
  };
}

export function buildPersonJsonLd(base: URL | undefined = getSiteUrl()) {
  return { "@context": "https://schema.org", ...personNode(base) };
}

export function buildAuthorJsonLd(base: URL | undefined = getSiteUrl()) {
  return personNode(base);
}

export function buildPublisherJsonLd(base: URL | undefined = getSiteUrl()) {
  return { ...personNode(base), name: SITE_NAME };
}

export function buildWebsiteJsonLd(base: URL | undefined = getSiteUrl()) {
  const url = base ? base.toString() : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    ...(url ? { "@id": `${url}#website`, url } : {}),
    name: `${SITE_NAME} — Software Engineering Portfolio`,
    alternateName: `${SITE_NAME}'s Portfolio`,
    description: HOME_DESCRIPTION,
    inLanguage: "en",
    ...(url ? { publisher: personNode(base) } : {}),
  };
}
