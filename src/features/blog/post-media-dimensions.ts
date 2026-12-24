import "server-only";

import fs from "fs";
import path from "path";
import { getPostContentDirByUuid } from "@/features/blog/data-access";
import { isSafeMediaFileName } from "@/features/blog/post-media";

export type MediaDimensions = { width: number; height: number };

const HEADER_BYTES = 128 * 1024;

function readHeader(fullPath: string): Buffer {
  const fd = fs.openSync(fullPath, "r");
  try {
    const buffer = Buffer.alloc(HEADER_BYTES);
    const read = fs.readSync(fd, buffer, 0, HEADER_BYTES, 0);
    return buffer.subarray(0, read);
  } finally {
    fs.closeSync(fd);
  }
}

// AVIF: first `ispe` box holds the stored size; `irot` (if any) rotates it for display.
function parseAvif(d: Buffer): MediaDimensions | null {
  const ispe = d.indexOf("ispe", 0, "latin1");
  if (ispe < 0 || ispe + 16 > d.length) return null;
  let width = d.readUInt32BE(ispe + 8);
  let height = d.readUInt32BE(ispe + 12);
  const irot = d.indexOf("irot", 0, "latin1");
  if (irot >= 0 && irot + 5 <= d.length && (d[irot + 4] & 3) % 2 === 1) {
    [width, height] = [height, width];
  }
  return width > 0 && height > 0 ? { width, height } : null;
}

function parsePng(d: Buffer): MediaDimensions | null {
  if (d.length < 24 || d.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: d.readUInt32BE(16), height: d.readUInt32BE(20) };
}

function parseJpeg(d: Buffer): MediaDimensions | null {
  if (d[0] !== 0xff || d[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < d.length) {
    if (d[offset] !== 0xff) return null;
    const marker = d[offset + 1];
    const length = d.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: d.readUInt16BE(offset + 7), height: d.readUInt16BE(offset + 5) };
    }
    offset += 2 + length;
  }
  return null;
}

function readDimensions(fullPath: string): MediaDimensions | null {
  const header = readHeader(fullPath);
  switch (path.extname(fullPath).toLowerCase()) {
    case ".avif":
      return parseAvif(header);
    case ".png":
      return parsePng(header);
    case ".jpg":
    case ".jpeg":
      return parseJpeg(header);
    default:
      return null;
  }
}

const cache = new Map<string, MediaDimensions | null>();

/** Intrinsic display dimensions of the relative images referenced by a post, keyed by file name. */
export function getPostMediaDimensions(uuid: string, content: string): Record<string, MediaDimensions> {
  const dir = getPostContentDirByUuid(uuid);
  if (!dir) return {};
  const result: Record<string, MediaDimensions> = {};

  for (const match of content.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
    const file = match[1].trim();
    if (/^(https?:\/\/|\/)/i.test(file) || !isSafeMediaFileName(file) || file in result) continue;
    const fullPath = path.join(dir, file);
    if (!cache.has(fullPath) || process.env.NODE_ENV !== "production") {
      try {
        cache.set(fullPath, fs.existsSync(fullPath) ? readDimensions(fullPath) : null);
      } catch {
        cache.set(fullPath, null);
      }
    }
    const dimensions = cache.get(fullPath);
    if (dimensions) result[file] = dimensions;
  }
  return result;
}
