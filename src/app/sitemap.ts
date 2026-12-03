import type { MetadataRoute } from "next";
import { listPosts } from "@/features/blog/loaders";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  if (!base) return [];
  return ["/", "/about", "/gallery", ...listPosts({ status: "published" }).filter(post => post.uuid).map(post => `/blog/${encodeURIComponent(post.uuid)}`)]
    .map(path => ({ url: new URL(path, base).toString() }));
}
