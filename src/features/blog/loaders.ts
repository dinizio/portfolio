import "server-only";

import { getPostByUuid, listPostSummaries } from "./data-access";
import type { PostDetail } from "./post-detail";
import type { PostSummary } from "./post-summary";

export function getPost(query: { uuid: string }): PostDetail | null {
  const post = getPostByUuid(query.uuid);
  return post?.status === "published" ? post : null;
}

export function listPosts(query: { status?: "published" | "draft" } = {}): PostSummary[] {
  const posts = listPostSummaries();
  return query.status ? posts.filter((post) => post.status === query.status) : posts;
}
