import Link from "next/link";
import { listPosts } from "@/features/blog/loaders";

function formatPublishedDate(value: string): string {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function PostList() {
  const posts = listPosts({ status: "published" });

  return (
    <div className="w-full flex flex-col gap-6 px-6 py-8">
      <div className="flex flex-col">
        {posts.map((post) => (
          <article
            key={post.uuid}
            className="flex flex-col gap-2 border-b border-border py-5 first:pt-0 last:border-0 last:pb-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <time
                dateTime={new Date(post.publishedAt).toISOString()}
                className="text-sm text-muted-foreground tabular-nums shrink-0"
              >
                {formatPublishedDate(post.publishedAt)}
              </time>
              <span className="text-sm text-muted-foreground shrink-0 font-light">
                {post.readingTime}
              </span>
            </div>
            <Link
              href={`/blog/${post.uuid}`}
              className="group w-fit decoration-transparent"
            >
              <h2 className="text-lg font-medium text-foreground group-hover:text-primary transition-colors duration-200">
                {post.title}
              </h2>
            </Link>
            {post.description && (
              <p className="text-sm text-muted-foreground font-light leading-relaxed">
                {post.description}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
