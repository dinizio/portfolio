import type { Metadata } from "next";
import { Suspense } from "react";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PostList } from "@/features/blog/components/PostList";
import { Spinner } from "@/components/ui/spinner";

export const metadata: Metadata = { title: "Blog", description: "Articles by Mateo Aleman on software engineering and technology." };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Workspace>
      <Header />
      <main className="flex-1 flex flex-col justify-start">
        <h1 className="sr-only">Mateo Aleman’s Blog</h1>
        <Suspense fallback={
          <div className="flex-1 flex items-center justify-center py-20">
            <Spinner />
          </div>
        }>
          <PostList />
        </Suspense>
      </main>
      <Footer />
    </Workspace>
  );
}
