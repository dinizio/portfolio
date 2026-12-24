import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import { getPost } from "@/features/blog/loaders";
import { PostDetailView } from "@/features/blog/components/PostDetailView";
import { StructuredData } from "@/components/StructuredData";
import {
  absoluteUrl,
  buildAuthorJsonLd,
  buildPageMetadata,
  buildPublisherJsonLd,
  toIsoDate,
} from "@/lib/seo";
import { postMediaUrl } from "@/features/blog/post-media";

function resolvePostImage(uuid: string, image: string): string | undefined {
  if (!image) return undefined;
  if (/^https?:\/\//i.test(image)) return image;
  return absoluteUrl(postMediaUrl(uuid, image));
}

type Params = Promise<{ id: string }>;

interface BlogPostPageProps {
  params: Params;
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = getPost({ uuid: id });
  if (!post) return { title: "Post not found", robots: { index: false, follow: false } };

  const publishedTime = toIsoDate(post.publishedAt);
  const modifiedTime = toIsoDate(post.updatedAt || post.publishedAt);

  return buildPageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${encodeURIComponent(post.uuid)}`,
    type: "article",
    publishedTime,
    modifiedTime,
    leadingImage: resolvePostImage(post.uuid, post.image),
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { id } = await params;

  // Invoke the application layer Query Service
  const post = getPost({ uuid: id });

  if (!post) {
    notFound();
  }

  const pageUrl = absoluteUrl(`/blog/${encodeURIComponent(post.uuid)}`);
  const imageUrl =
    resolvePostImage(post.uuid, post.image) ||
    absoluteUrl(`/og?title=${encodeURIComponent(post.title)}`);
  const publishedTime = toIsoDate(post.publishedAt);
  const modifiedTime = toIsoDate(post.updatedAt || post.publishedAt);

  const blogPosting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(publishedTime ? { datePublished: publishedTime } : {}),
    ...(modifiedTime ? { dateModified: modifiedTime } : {}),
    ...(pageUrl ? { mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl } } : {}),
    author: buildAuthorJsonLd(),
    publisher: buildPublisherJsonLd(),
    inLanguage: "en",
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        ...(absoluteUrl("/") ? { item: absoluteUrl("/") } : {}),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: post.title,
        ...(pageUrl ? { item: pageUrl } : {}),
      },
    ],
  };

  // Delegate all presentation and formatting to the bounded context interface component
  return (
    <>
      <StructuredData data={[blogPosting, breadcrumbs]} />
      <PostDetailView post={post} />
    </>
  );
}
