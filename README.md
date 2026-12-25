# Portfolio

Next.js App Router portfolio with a blog and about page. Blog posts are Markdown in `src/features/blog/content/`.

## Development

```sh
bun install --frozen-lockfile
bun run dev
bun run build
```

## Structure

- `src/app/`: routes, global layout, styles and loading UI.
- `src/features/blog/` and `src/features/about/`: feature-specific components and types. The blog isolates filesystem access in a server-only `data-access.ts` module and exposes loaders to the UI.
- `src/components/`: shared layout, Markdown rendering and UI primitives.
- `src/lib/`: shared utilities.

The existing URLs are `/`, `/about`, and `/blog/[id]`.


TODO:

UUID FOR POST

write iam rust post

write gitflow post

write why migrate arch to nixos post
## SEO implementation and configuration

Set `SITE_URL` to the public site's HTTP(S) origin (for example, `https://example.com`) at build time and at runtime. Do not include credentials, a path, query, or fragment. It is public metadata, not a secret. If absent or invalid, absolute metadata (canonical, Open Graph, Twitter, JSON-LD URLs, RSS) is omitted, the sitemap is empty, and robots.txt omits its sitemap URL; no production domain is guessed. Only posts explicitly marked `status: published` are public; drafts must not contain secrets, since repository content is not a secure storage mechanism.

In production, use `SITE_URL=https://dinizio.net`. The proxy must forward the original `Host` header so Next.js can redirect `giks.net`, `www.giks.net` and `www.dinizio.net` with HTTP 301. Keep DNS and TLS active for all three aliases.

In [Google Search Console](https://search.google.com/search-console), add the domain property `dinizio.net` and verify the Google-provided DNS TXT record. Alternatively, add the URL-prefix property `https://dinizio.net/`, set `GOOGLE_SITE_VERIFICATION` to the HTML tag's `content` value at build and runtime, deploy, and click Verify. Keep the verification record or tag in place. Submit `https://dinizio.net/sitemap.xml` after verification.

Technical SEO implemented in the app:

- `src/lib/seo.ts` centralizes titles, descriptions, canonical URLs, Open Graph/Twitter metadata, `Person`/`WebSite`/`BlogPosting`/`BreadcrumbList` JSON-LD, and the `/og` image URL builder.
- `src/app/og/route.tsx` renders 1200×630 Open Graph images from query parameters when a content item does not define its own `image` frontmatter.
- `src/app/not-found.tsx` provides a helpful 404 page; Next.js marks missing and draft posts `noindex` with HTTP 404.
- `src/app/sitemap.ts`, `src/app/robots.ts`, and `src/app/feed.xml/route.ts` expose only published canonical URLs and use `updatedAt || publishedAt` for `lastmod`/feed dates.
- Post frontmatter supports `description`, `updatedAt`, and `image`; when `description` is omitted, the first ~160 plain-text characters are derived.
- `src/components/StructuredData.tsx` safely escapes JSON-LD before injecting it into the page.
- Primary content and Markdown are server-rendered; Mermaid rendering is isolated in a tiny client component loaded only on pages that contain diagrams.
- Local Markdown images with known dimensions use `getImageProps` from `next/image` for responsive, lazy-loaded images and galleries; post authors and dates are visible and machine-readable (`<time datetime>`).

## CI and deployment

See [monitoring](monitoring/README.md) for uptime probes, notifications and server error logs.

GitHub Actions uses Bun 1.3.13 and runs `bun install --frozen-lockfile`, `bun test` and the production build (including Next.js TypeScript checks) on pushes and pull requests. Deployment is handled by Nixfleet: its `Azusa projects` workflow refreshes the `portfolio` flake pin and Lauren deploys the resulting commit.

Missing and draft posts return HTTP 404 and render Next.js’s not-found page with `noindex`. Blog routes have no route-level loading boundary so the status can be determined before streaming; their content-level loading fallback remains.

## Nix package and runtime contract

The flake provides `packages.x86_64-linux.portfolio` and `packages.aarch64-linux.portfolio` (also `default`). Build with `nix build .#portfolio`. Dependencies use the committed npm lockfile and fixed hashes; the Nix build uses the same EB Garamond typeface from a pinned Google Fonts source instead of downloading fonts during the sandboxed build.

Run the package's `bin/portfolio` Next.js CLI with arguments `start <package>/share/portfolio --hostname 127.0.0.1`, working directory `<package>/share/portfolio`, and `PORT` set to the desired port. The CLI runs with the package's Nix-pinned Node runtime; the development workflow remains Bun. `--hostname` is explicit: `HOST` and `HOSTNAME` are not read automatically by this CLI. `SITE_URL` remains public configuration; static metadata generated at build time uses the build-time value, and it must never contain secrets.

**A writable cache mount is required.** Next.js writes optimized images under `<package>/share/portfolio/.next/cache/images`; the Nix store is read-only. Before starting the service, bind-mount a writable directory over `<package>/share/portfolio/.next/cache`, owned by the service user. For example, a NixOS systemd service can set `CacheDirectory = "portfolio"` and `BindPaths = [ "/var/cache/portfolio:<package>/share/portfolio/.next/cache" ]`, using the actual package store path for `<package>` and setting `WorkingDirectory` and `ExecStart` as above. This requires systemd's filesystem namespace support. The package contains blog Markdown under `src/features/blog/content/` and built static assets; do not mount over the rest of `.next`. External images still require network access. Verify the service, its image cache, proxy routing, and rollback in the target environment.
