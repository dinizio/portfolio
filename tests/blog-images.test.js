import { expect, mock, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PostContent } from "../src/components/PostContent";

// Bun runs these server modules without Next's server-only marker alias.
mock.module("server-only", () => ({}));
const { getPostByUuid } = await import("../src/features/blog/data-access");
const { getPostMediaDimensions } = await import("../src/features/blog/post-media-dimensions");

for (const [post, uuid, count, galleryCount] of [
  ["IAM", "5c681467-ee2a-4e3a-91e3-3bfe10155201", 4, 0],
  ["Clair", "00dcb8da-22f7-4ae9-be2d-6b78ddd741d9", 5, 3],
  ["Rust Peru", "a8d5e821-6b2c-4f7f-bb8e-04664cdcf12b", 2, 2],
]) {
  test(`should serve responsive local images and preserve galleries when rendering ${post}`, () => {
    const { content, image } = getPostByUuid(uuid);
    const mediaDimensions = getPostMediaDimensions(uuid, content);
    const mediaBaseUrl = `/blog/${uuid}/media`;
    const html = renderToStaticMarkup(PostContent({ content, mediaBaseUrl, mediaDimensions }));

    expect(mediaDimensions[image]).toBeDefined();
    const images = html.match(/<img [^>]+>/g) ?? [];
    expect(images).toHaveLength(count);
    expect(images.filter(tag => tag.includes('class="post-gallery-image"'))).toHaveLength(galleryCount);
    expect(html).not.toContain("<p><figure");
    for (const tag of images) {
      expect(tag).toContain(`src="/_next/image?url=${encodeURIComponent(mediaBaseUrl + "/")}`);
      expect(tag).toContain('srcset="/_next/image?');
      expect(tag).toContain('sizes="');
      expect(tag).toMatch(/alt="[^"]+"/);
      expect(tag).toMatch(/width="\d+" height="\d+"/);
    }
  });
}

test("should preserve escaped inline image attributes when dimensions are unavailable", () => {
  const content = `See ![A "quoted" image](/preview.png "A & B") for details.`;
  const html = renderToStaticMarkup(PostContent({ content }));

  expect(html).toContain('<p>See <img class="post-image" src="/preview.png"');
  expect(html).toContain('alt="A &quot;quoted&quot; image" title="A &amp; B"');
  expect(html).not.toContain("<figure");
  expect(html).not.toContain("/_next/image");
});
