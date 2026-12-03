# Portfolio

Next.js App Router portfolio with a blog, gallery and about page. Content is stored as Markdown in `database/post/` and `database/gallery/`.

## Development

```sh
npm install
npm run dev
npm run build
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