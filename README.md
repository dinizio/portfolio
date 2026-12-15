# Portfolio

Next.js App Router portfolio with a blog, gallery and about page. Content is stored as Markdown in `database/post/` and `database/gallery/`.

## Development

```sh
bun install --frozen-lockfile
bun run dev
bun run build
```

## Structure

- `src/app/`: routes, global layout, styles and loading UI.
- `src/features/blog/`, `src/features/gallery/` and `src/features/about/`: feature-specific components and types. Blog and gallery isolate filesystem access in server-only `data-access.ts` modules and expose loaders to the UI.
- `src/components/`: shared layout, Markdown rendering and UI primitives.
- `src/lib/`: shared utilities.

The existing URLs are `/`, `/about`, `/gallery`, and `/blog/[id]`.


TODO:

UUID FOR POST

write iam rust post

write gitflow post

write why migrate arch to nixos post
## SEO configuration

Set `SITE_URL` to the public site's HTTP(S) origin (for example, `https://example.com`) at build time and at runtime. Do not include credentials, a path, query, or fragment. It is public metadata, not a secret. If absent or invalid, the sitemap is empty and robots.txt omits its sitemap URL; no production domain is guessed. Only posts explicitly marked `status: published` are public; drafts must not contain secrets, since repository content is not a secure storage mechanism.

## CI and deployment

GitHub Actions uses Bun 1.3.13 and runs `bun install --frozen-lockfile` and the production build (including Next.js TypeScript checks) on pushes and pull requests. Configure the repository Actions secret `DOKPLOY_WEBHOOK_URL` with the HTTPS Dokploy deployment webhook. After the build succeeds, pushes to `main` or `master` trigger the webhook; redirects and statuses other than 200/201 fail. The webhook does not guarantee that Dokploy deploys the validated SHA: a later push can cause a different revision to be deployed. A guarantee requires deploying the validated SHA or an immutable artifact. The webhook URL is a secret: do not commit it or put it in `SITE_URL`. Webhook acceptance only confirms receipt, not deployment completion or service health; verify the deployment and critical pages separately in Dokploy and have a rollback plan. Pull requests never deploy.

Missing and draft posts return HTTP 404 and render Next.js’s not-found page with `noindex`. Blog routes have no route-level loading boundary so the status can be determined before streaming; their content-level loading fallback remains.

## Nix package and runtime contract

The flake provides `packages.x86_64-linux.portfolio` and `packages.aarch64-linux.portfolio` (also `default`). Build with `nix build .#portfolio`. Dependencies use the committed npm lockfile and fixed hashes; the Nix build uses the same EB Garamond typeface from a pinned Google Fonts source instead of downloading fonts during the sandboxed build.

Run the package's `bin/portfolio` Next.js CLI with arguments `start <package>/share/portfolio --hostname 127.0.0.1`, working directory `<package>/share/portfolio`, and `PORT` set to the desired port. The CLI runs with the package's Nix-pinned Node runtime; the development workflow remains Bun. `--hostname` is explicit: `HOST` and `HOSTNAME` are not read automatically by this CLI. `SITE_URL` remains public configuration; static metadata generated at build time uses the build-time value, and it must never contain secrets.

**A writable cache mount is required.** Next.js writes optimized images under `<package>/share/portfolio/.next/cache/images`; the Nix store is read-only. Before starting the service, bind-mount a writable directory over `<package>/share/portfolio/.next/cache`, owned by the service user. For example, a NixOS systemd service can set `CacheDirectory = "portfolio"` and `BindPaths = [ "/var/cache/portfolio:<package>/share/portfolio/.next/cache" ]`, using the actual package store path for `<package>` and setting `WorkingDirectory` and `ExecStart` as above. This requires systemd's filesystem namespace support. The package contains its Markdown database and built static assets; do not mount over the rest of `.next`. External images still require network access. Verify the service, its image cache, proxy routing, and rollback in the target environment.
