---
name: seo
description: Technical SEO implementation and audit playbook independent of any framework, tool, or integration. Use when auditing, implementing, or improving crawlability, indexability, canonical URLs, redirects, metadata, structured data, sitemaps, robots.txt, internal linking, semantic HTML, Core Web Vitals, content architecture, E-E-A-T, and organic measurement for a website or blog.
---

# Technical SEO Playbook

## Objective

Make every public page discoverable, crawlable, indexable under one canonical URL, understandable to search engines and users, fast, accessible, and measurable.

## Activation conditions

- **Use when:** auditing a site's SEO, adding or changing pages/content/metadata, working on routes, sitemaps, robots.txt, canonical URLs, redirects, structured data, semantic HTML, internal links, image optimization, performance, or organic measurement.
- **Do NOT use when:** the task is unrelated to search visibility, or the work is exclusively paid advertising, email, or non-indexed internal tooling.

## Non-negotiable rules

1. **Verify the live output, not assumptions.** Inspect the rendered HTML, HTTP status, and response headers. Never claim an SEO change without checking the produced page.
2. **One canonical URL per content item.** Every indexable page has a unique `<title>`, a unique meta description, exactly one `<h1>`, a self-referencing canonical, and `lang` on `<html>`.
3. **Server-render the critical surface.** Primary content, metadata, canonical links, and navigation links must be present in the initial HTML. Do not depend on client-side JavaScript for indexable content.
4. **Index only public, published content.** Use `noindex` or 404 for drafts, missing content, private areas, search results, and error pages. Never expose drafts in sitemaps or feeds.
5. **Never guess a production domain.** Use the configured canonical origin. If no origin is configured, omit absolute-URL discovery files instead of hardcoding a domain.
6. **Structured data must describe visible content.** Keep JSON-LD synchronized with the page, escape injected JSON, and validate it.
7. **Measure before and after.** Record status, index coverage, Core Web Vitals, organic queries, and conversions before changing a site.

## Execution workflow

### 1. Inventory and baseline

1. Enumerate every public URL from routes, content files, and generated discovery files.
2. Probe each URL for status code, redirect chain, `<title>`, meta description, `<h1>`, canonical, robots directive, Open Graph, JSON-LD, and response time.
3. Check `robots.txt`, `sitemap.xml`, RSS/Atom feeds, `404` behavior, `favicon`, and `robots` meta tags.
4. Record baseline Core Web Vitals (LCP, INP, CLS), index coverage, and organic metrics when available.

```sh
curl -sS -D - https://example.com/path -o /tmp/page.html
rg -n '<title>|name="description"|rel="canonical"|name="robots"|property="og:|application/ld\+json|<h1' /tmp/page.html
curl -sS https://example.com/robots.txt
curl -sS https://example.com/sitemap.xml
```

### 2. Crawlability and indexability

- `robots.txt`: allow public pages and assets required for rendering (CSS, JS, images); do not block the whole site by accident; disallow private paths; reference the absolute sitemap URL.
- `meta robots` / `X-Robots-Tag`: `noindex` for drafts, missing pages, internal search, and non-public flows. Never combine `noindex` with a URL that appears in the sitemap.
- HTTP status: `200` for published pages, `301` for permanent moves, `404`/`410` for missing content, `5xx` never used for SEO control.
- Redirects: one hop only, no chains or loops, preserve query/path where relevant, redirect HTTP to HTTPS and alternate hosts to the canonical host.
- Canonicalization: absolute or `metadataBase`-resolved self-canonical on every indexable page; consistent trailing slash policy; no duplicate filters/parameters indexed.
- Sitemap: only canonical, `200`, indexable, published URLs; include accurate `lastmod` when known; no drafts, redirects, 404s, or noindex pages; return an empty sitemap when no canonical origin is configured.
- Feeds: expose RSS/Atom with absolute canonical item URLs only when the origin is configured; link it with `<link rel="alternate" type="application/rss+xml">`.

### 3. Rendering, architecture, and internal links

- Render primary content and metadata on the server (SSR/SSG). Isolate interactive widgets behind client islands; avoid hydrating whole content pages just for one effect.
- Use semantic landmarks: `<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<footer>`.
- Keep one `<h1>` per page and a logical heading order; never skip levels for styling.
- Use descriptive anchor text (not "click here"), link related posts/tags, and prevent orphan pages.
- Prefer stable, readable, lowercase hyphenated URLs. If an existing URL must change, add a permanent redirect from the old URL.
- Keep topic clusters and pillar pages discoverable through navigation, breadcrumbs, and contextual internal links.

### 4. Metadata and discovery

- `<title>`: unique, descriptive, front-loaded primary keyword, roughly 50–60 characters; use a consistent site-name template.
- Meta description: unique, benefit-driven summary, roughly 140–160 characters, matching the page's actual content.
- Canonical: one self-referencing canonical per indexable page; never canonicalize unrelated pages to the home page.
- Open Graph and Twitter cards: title, description, URL, site name, type (`website` or `article`), image (absolute URL, ~1200×630), locale. Use `article:published_time`, `article:modified_time`, and tags where relevant.
- Provide visible author byline, publish date with `<time datetime="...">`, update date when changed, and identifiable authorship.
- `favicon`/app icons, `manifest`, and language attributes must be present.

### 5. Structured data (JSON-LD)

- Add JSON-LD that matches the visible page:
  - `WebSite` for the site identity (name, URL, description, language).
  - `Person` for the author/owner (name, URL, sameAs, jobTitle, knowsAbout).
  - `BlogPosting` for articles (headline, description, image, datePublished, dateModified, author, publisher, keywords, mainEntityOfPage, URL).
  - `BreadcrumbList` only when visible breadcrumbs exist.
- Escape JSON before injecting it into HTML: replace `<`, `>`, `&`, `\u2028`, and `\u2029` with Unicode escapes.
- Validate with Google's Rich Results Test or Schema Markup Validator; never mark up hidden or nonexistent content.

```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Visible post title",
  "description": "Visible summary",
  "datePublished": "2026-05-02T00:00:00.000Z",
  "dateModified": "2026-05-02T00:00:00.000Z",
  "author": { "@type": "Person", "name": "Author Name", "url": "https://example.com/about" },
  "mainEntityOfPage": "https://example.com/blog/post-slug",
  "image": "https://example.com/images/cover.jpg"
}
```

### 6. Content, semantics, and E-E-A-T

- Satisfy search intent with original, accurate, useful content; prefer depth and concrete evidence over volume.
- Support E-E-A-T with identifiable authorship, an about page, first-hand experience, reliable sources, citations, and accurate update dates.
- Use descriptive image alt text; use empty `alt=""` only for decorative images.
- Set intrinsic image dimensions or aspect ratios to prevent layout shifts; lazy-load below-the-fold media and prioritize the LCP image.
- Add `description`, `updatedAt`, and cover `image` support to content models so metadata does not drift from content.
- Avoid keyword cannibalization: one primary intent per URL; consolidate overlapping pages and link them explicitly.

### 7. Performance, UX, and accessibility

- Target Core Web Vitals: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at the 75th percentile.
- Reduce client JavaScript; lazy-load heavy renderers (charts, diagrams, editors) only on pages that need them.
- Optimize images (modern formats, responsive `sizes`, CDN) and fonts (subset, `display: swap`, preload only critical fonts).
- Ensure responsive layouts, readable typography, sufficient contrast, keyboard navigation, visible focus, and reduced-motion support.
- Avoid intrusive interstitials and unnecessary elements that hide or delay primary content.
- Use clean error states: a helpful `404` page, no soft 404s, and no indexing of error templates.

### 8. Off-page and measurement

- Build authority through quality backlinks, brand mentions, community participation, and consistent author identity; include verified external profiles in `Person.sameAs`.
- Connect Google Search Console and Bing Webmaster Tools; submit the sitemap; monitor index coverage, queries, impressions, CTR, average position, Core Web Vitals, and 404/5xx trends.
- Track content performance and conversions per URL; prioritize updates by impact and refresh stale content deliberately.

## Verification checklist

- [ ] Public URLs return `200`; missing content returns `404`; merges use single-hop `301`.
- [ ] Initial HTML contains title, description, canonical, `h1`, body content, and internal links.
- [ ] Titles and descriptions are unique and within length targets; headings are hierarchical.
- [ ] Every indexable page has a self-canonical; non-public pages are `noindex`.
- [ ] Sitemap contains only canonical, indexable, published URLs and valid `lastmod` values.
- [ ] `robots.txt` references the absolute sitemap and does not block rendering assets.
- [ ] Open Graph/Twitter metadata and JSON-LD are valid and match visible content.
- [ ] Images have alt text/dimensions; the LCP image is prioritized; interactive JS is isolated.
- [ ] Core Web Vitals, accessibility, mobile layout, and contrast checks pass.
- [ ] Feed/sitemap/schema tests pass with and without the configured `SITE_URL`.

## Priority order for a personal blog

1. Content quality and Technical SEO (critical).
2. Information architecture and On-Page SEO.
3. Semantic SEO, UX, authority, and credibility.
4. Off-Page SEO (progressive).
5. Measurement and optimization (continuous).
