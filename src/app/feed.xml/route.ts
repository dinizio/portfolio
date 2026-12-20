import { listPosts } from "@/features/blog/loaders";
import { getSiteUrl } from "@/lib/site-url";
import { AUTHOR, HOME_DESCRIPTION, SITE_NAME, toIsoDate } from "@/lib/seo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const dynamic = "force-dynamic";

export function GET() {
  const base = getSiteUrl();
  const headers = {
    "Content-Type": "application/rss+xml; charset=utf-8",
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
  };

  if (!base) {
    return new Response("", { status: 404, headers });
  }

  const posts = listPosts({ status: "published" }).filter((post) => post.uuid);
  const items = posts
    .map((post) => {
      const url = new URL(`/blog/${encodeURIComponent(post.uuid)}`, base).toString();
      const pubDate = toIsoDate(post.publishedAt);
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <description>${escapeXml(post.description)}</description>`,
        pubDate ? `      <pubDate>${new Date(pubDate).toUTCString()}</pubDate>` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(base.toString())}</link>
    <description>${escapeXml(HOME_DESCRIPTION)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(new URL("/feed.xml", base).toString())}" rel="self" type="application/rss+xml" />
    <managingEditor>${escapeXml(AUTHOR.handle)} (${escapeXml(AUTHOR.name)})</managingEditor>
${items}
  </channel>
</rss>`;

  return new Response(xml, { headers });
}
