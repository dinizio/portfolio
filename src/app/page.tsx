import type { Metadata } from "next";
import { Suspense } from "react";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StructuredData } from "@/components/StructuredData";
import { PostList } from "@/features/blog/components/PostList";
import { Spinner } from "@/components/ui/spinner";
import { buildPageMetadata, buildPersonJsonLd, buildWebsiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Mateo Aleman — Software Engineering Portfolio",
  description:
    "Personal portfolio and blog of Mateo Aleman, a Software Engineering student at UPC interested in low-level programming, Rust, operating systems, and software architecture.",
  path: "/",
  absoluteTitle: true,
  keywords: ["Mateo Aleman", "portfolio", "software engineering", "Rust", "UPC"],
});

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Workspace>
      <StructuredData data={[buildWebsiteJsonLd(), buildPersonJsonLd()]} />
      <Header />
      <main className="flex-1 flex flex-col justify-start">
        <h1 className="sr-only">Mateo Aleman — Software Engineering Portfolio</h1>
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
