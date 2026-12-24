import "server-only";

import fs from "fs";
import path from "path";
import { getPostContentDirByUuid } from "@/features/blog/data-access";

const MIME: Record<string, string> = {
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

export function isSafeMediaFileName(file: string): boolean {
  return /^[a-zA-Z0-9._-]+\.(avif|webp|png|jpe?g)$/i.test(file);
}

export function readPostMediaFile(
  uuid: string,
  file: string,
): { buffer: Buffer; contentType: string } | null {
  if (!isSafeMediaFileName(file)) return null;
  const dir = getPostContentDirByUuid(uuid);
  if (!dir) return null;
  const fullPath = path.join(dir, file);
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) return null;
  const ext = path.extname(file).toLowerCase();
  return {
    buffer: fs.readFileSync(fullPath),
    contentType: MIME[ext] ?? "application/octet-stream",
  };
}

export function postMediaUrl(uuid: string, file: string): string {
  return `/blog/${encodeURIComponent(uuid)}/media/${encodeURIComponent(file)}`;
}