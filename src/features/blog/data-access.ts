import "server-only";

import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import type { PostSummary } from "@/features/blog/post-summary";
import type { PostDetail } from "@/features/blog/post-detail";

const POSTS_DIR = path.join(process.cwd(), "src", "features", "blog", "content");

function parsePost(raw: string): { data: Record<string, unknown>; content: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n)?([\s\S]*)$/);
  if (!match) return { data: {}, content: raw };
  const yamlContent = match[1];
  const bodyContent = match[2] ?? "";
  return {
    data: (yaml.load(yamlContent) as Record<string, unknown>) ?? {},
    content: bodyContent,
  };
}

function calculateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

function deriveDescription(content: string): string {
  const plainText = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*\|.*\|\s*$/gm, " ")
    .replace(/[*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (plainText.length <= 160) return plainText;
  return `${plainText.slice(0, 157).trimEnd()}...`;
}

function buildPostDetail(file: string): PostDetail | null {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf-8");
  const { data, content } = parsePost(raw);
  const uuid = String(data.uuid ?? "");
  if (!uuid) return null;

  const publishedAt = data.publishedAt ? String(data.publishedAt) : "";
  const description =
    typeof data.description === "string" && data.description.trim()
      ? data.description.trim()
      : deriveDescription(content);

  return {
    uuid,
    title: String(data.title ?? ""),
    description,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    status: data.status === "published" ? "published" : "draft",
    publishedAt,
    updatedAt: data.updatedAt ? String(data.updatedAt) : publishedAt,
    image: typeof data.image === "string" ? data.image : "",
    readingTime: calculateReadingTime(content),
    content,
  } satisfies PostDetail;
}

export function listPostSummaries(): PostSummary[] {
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  return files
    .map((file) => {
      const post = buildPostDetail(file);
      if (!post) return null;
      const { content: _content, image: _image, ...summary } = post;
      return summary satisfies PostSummary;
    })
    .filter((post): post is PostSummary => post !== null)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
}

export function getPostByUuid(uuid: string): PostDetail | null {
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  for (const file of files) {
    const post = buildPostDetail(file);
    if (post?.uuid === uuid && post.status === "published") {
      return post;
    }
  }

  return null;
}
