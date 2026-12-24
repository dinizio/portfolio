import { readPostMediaFile } from "@/features/blog/post-media";

type Params = Promise<{ id: string; file: string }>;

export async function GET(_request: Request, context: { params: Params }) {
  const { id, file } = await context.params;
  const media = readPostMediaFile(id, file);
  if (!media) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(media.buffer), {
    headers: {
      "Content-Type": media.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}