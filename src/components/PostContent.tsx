import React from "react";
import { getImageProps } from "next/image";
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

interface PostImage {
  href: string;
  alt: string;
  title: string | null;
}

interface GalleryImage extends PostImage, MediaDimensions {
  ratio: number;
}

interface GalleryToken {
  type: "imageGallery";
  raw: string;
  images: GalleryImage[];
}

interface PostAsideToken {
  type: "postAside";
  raw: string;
  blockTokens: Tokens.Generic[];
}

const ROW_TARGET_RATIO_SUM = 2.4;
const ROW_MAX_ITEMS = 3;

// Marked emits HTML strings, so use Next's image loader without a React mount per image.
function imageAttributes(
  { href, alt, title, width, height }: PostImage & Partial<MediaDimensions>,
  sizes = "(max-width: 45rem) calc(100vw - 3rem), 42rem",
): string {
  const label = `alt="${escapeAttribute(alt)}"${title ? ` title="${escapeAttribute(title)}"` : ""}`;
  const loading = 'loading="lazy" decoding="async"';
  if (!width || !height || !/^\/(?!\/)/.test(href)) {
    return `src="${escapeAttribute(href)}" ${label} ${loading}`;
  }
  const { props } = getImageProps({ src: href, alt, width, height, sizes });
  const responsive = props.srcSet && props.sizes
    ? `sizes="${escapeAttribute(props.sizes)}" srcset="${escapeAttribute(props.srcSet)}" `
    : "";
  return `${label} width="${width}" height="${height}" ${loading} ${responsive}src="${escapeAttribute(props.src)}"`;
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

function isAsideFigure(token: Tokens.Generic): boolean {
  const images = paragraphImages(token);
  return images !== null && images.length === 1 && images[0].title === "aside";
}

/** Portrait image + following paragraphs in one two-column block (text left, image right). */
function wrapAsideBlocks(tokens: Tokens.Generic[]): void {
  let index = 0;
  while (index < tokens.length) {
    if (!isAsideFigure(tokens[index])) {
      index++;
      continue;
    }
    const blockTokens: Tokens.Generic[] = [tokens[index]];
    let end = index + 1;
    while (end < tokens.length) {
      const next = tokens[end];
      if (next.type === "heading" || next.type === "imageGallery" || isAsideFigure(next)) break;
      if (next.type === "paragraph") {
        blockTokens.push(next);
        end++;
        continue;
      }
      if (next.type === "space") {
        end++;
        continue;
      }
      break;
    }
    if (blockTokens.length < 2) {
      index++;
      continue;
    }
    const asideBlock: PostAsideToken = {
      type: "postAside",
      raw: blockTokens.map((token) => token.raw).join("\n"),
      blockTokens,
    };
    tokens.splice(index, end - index, asideBlock as unknown as Tokens.Generic);
    index++;
  }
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
      const rowRatio = row.reduce((total, image) => total + image.ratio, 0);
      const items = row
        .map((image) => {
          // Mirror the 45rem content width, 24rem row height cap and mobile stacking.
          const share = image.ratio / rowRatio;
          const maxWidth = Math.min(45 * share, 24 * image.ratio);
          const mobile = stack ? "(max-width: 30rem) calc(100vw - 3rem), " : "";
          const sizes = `${mobile}(max-width: 48rem) ${Math.ceil(share * 100)}vw, ${maxWidth.toFixed(2)}rem`;
          const ratio = image.ratio.toFixed(4);
          return `<figure class="post-gallery-item" style="--ratio:${ratio}"><img class="post-gallery-image" ${imageAttributes(image, sizes)}></figure>`;
        })
        .join("");
      return `<div class="post-gallery-row${stack}" style="--row-ratio:${rowRatio.toFixed(4)}">${items}</div>`;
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
      {
        name: "postAside",
        renderer(token) {
          const { blockTokens } = token as unknown as PostAsideToken;
          const body = this.parser.parse(blockTokens);
          return `<div class="post-aside-block">${body}</div>`;
        },
      },
    ],
    hooks: {
      processAllTokens(tokens) {
        const list = tokens as Tokens.Generic[];
        wrapAsideBlocks(list);
        groupConsecutiveImages(list, dimensions);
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
      paragraph(token: Tokens.Paragraph) {
        const images = paragraphImages(token);
        if (!images) return false;
        const aside = images.length === 1 && images[0].title === "aside";
        const landscape =
          images.length === 1 &&
          !aside &&
          images[0].href &&
          (() => {
            const size = dimensionsFor(images[0].href, dimensions);
            return size ? size.width > size.height : false;
          })();
        const figureClass = aside
          ? "post-figure post-figure--aside"
          : landscape
            ? "post-figure post-figure--landscape"
            : "post-figure";
        return `<figure class="${figureClass}">${this.parser.parseInline(token.tokens)}</figure>`;
      },
      image(token: Tokens.Image) {
        if (!token.href || !/^(https?:\/\/|\/)/i.test(token.href)) return escapeAttribute(token.text);
        const { href, text: alt, title } = token;
        const image = { href, alt, title, ...dimensionsFor(href, dimensions) };
        const aside = title === "aside";
        const landscape = !aside && image.width && image.height && image.width > image.height;
        const sizes = aside
          ? "(max-width: 40rem) 38vw, 12.5rem"
          : landscape
            ? "(max-width: 45rem) calc(100vw - 3rem), 42rem"
            : "(max-width: 45rem) calc(100vw - 3rem), 42rem";
        const imageClass = aside
          ? "post-image post-image--aside"
          : landscape
            ? "post-image post-image--landscape"
            : "post-image";
        return `<img class="${imageClass}" ${imageAttributes(image, sizes)}>`;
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
