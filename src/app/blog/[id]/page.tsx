import React from "react";
import { notFound } from "next/navigation";
import { getPost } from "@/features/blog/loaders";
import { PostDetailView } from "@/features/blog/components/PostDetailView";

type Params = Promise<{ id: string }>;

interface BlogPostPageProps {
  params: Params;
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { id } = await params;

  // Invoke the application layer Query Service
  const post = getPost({ uuid: id });

  if (!post) {
    notFound();
  }

  // Delegate all presentation and formatting to the bounded context interface component
  return <PostDetailView post={post} />;
}
