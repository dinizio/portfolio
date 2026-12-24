import React from "react";
import { Marked, type Tokens } from "marked";
import { gfmHeadingId } from "marked-gfm-heading-id";
import { PostProseHtml } from "@/components/PostProseHtml";

interface PostContentProps {
  content: string;
  mediaBaseUrl?: string;
  mediaDimensions?: MediaDimensionMap;
}

function rewriteRelativeMediaUrls(content: string, mediaBaseUrl: string): string {
  return content.replace(/!\[([^\]]*)\]\(([^)\s]+)([^)]*)\)/g, (match, alt, href, rest) => {
    const trimmed = href.trim();
    if (/^(https?:\/\/|\/)/i.test(trimmed)) return match;
    return `![${alt}](${mediaBaseUrl}/${encodeURIComponent(trimmed)}${rest})`;
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value);
}

type MediaDimensions = { width: number; height: number };
type MediaDimensionMap = Record<string, MediaDimensions>;

interface GalleryImage {
  href: string;
  alt: string;
  title: string | null;
  ratio: number;
  width: number;
  height: number;
}

interface GalleryToken {
  type: "imageGallery";
  raw: string;
  images: GalleryImage[];
}

const ROW_TARGET_RATIO_SUM = 2.4;
const ROW_MAX_ITEMS = 3;

function imageAttributes(image: Tokens.Image, dimensions?: MediaDimensions): string {
  const title = image.title ? ` title="${escapeAttribute(image.title)}"` : "";
  const size = dimensions ? ` width="${dimensions.width}" height="${dimensions.height}"` : "";
  return `src="${escapeAttribute(image.href)}" alt="${escapeAttribute(image.text)}"${title}${size} loading="lazy" decoding="async"`;
}

function dimensionsFor(href: string, dimensions: MediaDimensionMap): MediaDimensions | undefined {
  const file = decodeURIComponent(href.split("/").pop() ?? "");
  return dimensions[file];
}

/** Images that stand alone in a paragraph (ignoring whitespace and line breaks). */
function paragraphImages(token: Tokens.Generic): Tokens.Image[] | null {
  if (token.type !== "paragraph" || !token.tokens) return null;
  const images: Tokens.Image[] = [];
  for (const child of token.tokens as Tokens.Generic[]) {
    if (child.type === "image") images.push(child as Tokens.Image);
    else if (child.type === "br" || (child.type === "text" && !child.raw.trim())) continue;
    else return null;
  }
  return images.length > 0 ? images : null;
}

function groupConsecutiveImages(tokens: Tokens.Generic[], dimensions: MediaDimensionMap): void {
  let index = 0;
  while (index < tokens.length) {
    const first = paragraphImages(tokens[index]);
    if (!first) {
      index++;
      continue;
    }
    const images = [...first];
    let end = index + 1;
    // Blank lines between image paragraphs appear as `space` tokens.
    for (let cursor = index + 1; cursor < tokens.length; cursor++) {
      if (tokens[cursor].type === "space") continue;
      const next = paragraphImages(tokens[cursor]);
      if (!next) break;
      images.push(...next);
      end = cursor + 1;
    }

    const measured = images.map((image) => ({ image, size: dimensionsFor(image.href, dimensions) }));
    const eligible = images.length > 1 && measured.every(({ size }) => size);
    if (!eligible) {
      index = end;
      continue;
    }

    const gallery: GalleryToken = {
      type: "imageGallery",
      raw: tokens.slice(index, end).map((t) => t.raw).join(""),
      images: measured.map(({ image, size }) => ({
        href: image.href,
        alt: image.text,
        title: image.title,
        ratio: size!.width / size!.height,
        width: size!.width,
        height: size!.height,
      })),
    };
    tokens.splice(index, end - index, gallery as unknown as Tokens.Generic);
    index++;
  }
}

/** Greedy justified rows: each row fills the width, so every image in it shares one height. */
function packRows(images: GalleryImage[]): GalleryImage[][] {
  const rows: GalleryImage[][] = [];
  let row: GalleryImage[] = [];
  let sum = 0;
  for (const image of images) {
    row.push(image);
    sum += image.ratio;
    if (sum >= ROW_TARGET_RATIO_SUM || row.length === ROW_MAX_ITEMS) {
      rows.push(row);
      row = [];
      sum = 0;
    }
  }
  if (row.length > 0) {
    // Avoid an orphan: fold a lone leftover into the previous row when that stays balanced.
    if (row.length === 1 && rows.length > 0 && rows[rows.length - 1].length < ROW_MAX_ITEMS) {
      rows[rows.length - 1].push(row[0]);
    } else {
      rows.push(row);
    }
  }
  return rows;
}

function renderGallery(token: GalleryToken): string {
  const rows = packRows(token.images)
    .map((row) => {
      const stack = row.length > 1 && row.every((image) => image.ratio > 1.2) ? " post-gallery-row--stack" : "";
      const items = row
        .map((image) => {
          const title = image.title ? ` title="${escapeAttribute(image.title)}"` : "";
          const ratio = image.ratio.toFixed(4);
          return `<figure class="post-gallery-item" style="--ratio:${ratio}"><img class="post-gallery-image" src="${escapeAttribute(image.href)}" alt="${escapeAttribute(image.alt)}"${title} width="${image.width}" height="${image.height}" loading="lazy" decoding="async"></figure>`;
        })
        .join("");
      const rowRatio = row.reduce((total, image) => total + image.ratio, 0).toFixed(4);
      return `<div class="post-gallery-row${stack}" style="--row-ratio:${rowRatio}">${items}</div>`;
    })
    .join("");
  return `<div class="post-gallery">${rows}</div>`;
}

function createMarked(dimensions: MediaDimensionMap): Marked {
  const instance = new Marked();
  instance.use(gfmHeadingId());
  instance.use({
    extensions: [
      {
        name: "imageGallery",
        renderer(token) {
          return renderGallery(token as unknown as GalleryToken);
        },
      },
    ],
    hooks: {
      processAllTokens(tokens) {
        groupConsecutiveImages(tokens as Tokens.Generic[], dimensions);
        return tokens;
      },
    },
    renderer: {
      code({ text, lang }: Tokens.Code) {
        if (lang === "mermaid") {
          return `<div class="mermaid py-4 flex justify-center">${text}</div>`;
        }
        return `<pre><code class="language-${escapeAttribute(lang || "text")}">${escapeHtml(text)}</code></pre>`;
      },
      image(token: Tokens.Image) {
        if (!token.href || !/^(https?:\/\/|\/)/i.test(token.href)) return escapeAttribute(token.text);
        return `<figure class="post-figure"><img class="post-image" ${imageAttributes(token, dimensionsFor(token.href, dimensions))}></figure>`;
      },
    },
  });
  return instance;
}

export function PostContent({ content, mediaBaseUrl, mediaDimensions = {} }: PostContentProps) {
  const source = mediaBaseUrl ? rewriteRelativeMediaUrls(content, mediaBaseUrl) : content;
  const htmlContent = createMarked(mediaDimensions).parse(source) as string;

  const hasMermaid = /class="[^"]*\bmermaid\b/.test(htmlContent);

  return <PostProseHtml html={htmlContent} renderMermaid={hasMermaid} />;
}
