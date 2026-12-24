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
    <div className="w-full flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-4">
        {posts.map((post) => (
          <article key={post.uuid} className="flex flex-col gap-1 border-b border-muted pb-4 last:border-0 last:pb-0">
            <Link
              href={`/blog/${post.uuid}`}
              className="flex flex-col gap-1 py-2 group cursor-pointer decoration-transparent"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <time
                  dateTime={new Date(post.publishedAt).toISOString()}
                  className="text-sm text-muted-foreground shrink-0"
                >
                  {formatPublishedDate(post.publishedAt)}
                </time>
                <span className="text-sm text-muted-foreground shrink-0 font-light">
                  {post.readingTime}
                </span>
              </div>
              <h2 className="text-base font-medium text-foreground group-hover:text-muted-foreground transition-colors duration-200">
                {post.title}
              </h2>
            </Link>
            {post.description && (
              <p className="text-sm text-muted-foreground font-light">
                {post.description}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
