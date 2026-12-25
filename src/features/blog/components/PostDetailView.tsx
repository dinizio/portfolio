import React from "react";
import Link from "next/link";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PostContent } from "@/components/PostContent";
import { getPostMediaDimensions } from "@/features/blog/post-media-dimensions";
import type { PostDetail } from "@/features/blog/post-detail";

interface PostDetailViewProps {
  post: PostDetail;
}

export function PostDetailView({ post }: PostDetailViewProps) {
  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-US", {
        year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    })
    : "";

  return (
    <Workspace>
      <Header />
      <main className="flex-1 flex flex-col justify-start px-6 py-8">
        <article className="flex flex-col gap-6 py-4">
          <header className="flex flex-col gap-3">
            <Link
              href="/"
              className="text-xs text-muted-foreground hover:text-primary transition-colors w-fit flex items-center gap-1 font-light"
            >
              <span aria-hidden="true">&larr;</span> Back
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground mt-2 text-balance">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>
                By{" "}
                <Link href="/about" className="text-foreground hover:text-primary transition-colors">
                  Mateo Aleman
                </Link>
              </span>
              {formattedDate && <span aria-hidden="true">•</span>}
              {formattedDate && (
                <time
                  dateTime={new Date(post.publishedAt).toISOString()}
                  className="tabular-nums"
                >
                  {formattedDate}
                </time>
              )}
              <span aria-hidden="true">•</span>
              <span>{post.readingTime}</span>
            </div>
          </header>

          <PostContent
            content={post.content}
            mediaBaseUrl={`/blog/${encodeURIComponent(post.uuid)}/media`}
            mediaDimensions={getPostMediaDimensions(post.uuid, post.content)}
          />
        </article>
      </main>
      <Footer />
    </Workspace>
  );
}
