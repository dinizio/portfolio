import type { MetadataRoute } from "next";
import { listPosts } from "@/features/blog/loaders";
import { getSiteUrl } from "@/lib/site-url";
import { toIsoDate } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  if (!base) return [];

  const posts = listPosts({ status: "published" }).filter((post) => post.uuid);
  const latestPostDate = posts
    .map((post) => toIsoDate(post.updatedAt || post.publishedAt))
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: new URL("/", base).toString(),
      ...(latestPostDate ? { lastModified: new Date(latestPostDate) } : {}),
      changeFrequency: "weekly",
      priority: 1,
    },
    { url: new URL("/about", base).toString(), changeFrequency: "monthly", priority: 0.7 },
    { url: new URL("/gallery", base).toString(), changeFrequency: "monthly", priority: 0.6 },
  ];

  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: new URL(`/blog/${encodeURIComponent(post.uuid)}`, base).toString(),
    ...(toIsoDate(post.updatedAt || post.publishedAt)
      ? { lastModified: new Date(post.updatedAt || post.publishedAt) }
      : {}),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticPages, ...postPages];
}
