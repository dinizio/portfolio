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

`railpack.json` configures the Node provider with Node 24.22.1 and Bun 1.3.13, and starts the application on port 49160. Before deployment, verify that port 49160 is available on the Dokploy server where required, and configure the Dokploy service and proxy to route to the application port. Local availability does not establish server availability.
