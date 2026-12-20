import type { Metadata } from "next";
import Link from "next/link";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <Workspace>
      <Header />
      <main className="flex-1 flex flex-col items-start justify-center gap-4 p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Page not found</h1>
        <p className="text-sm text-muted-foreground">
          The page you are looking for does not exist or has moved.
        </p>
        <Link href="/" className="text-sm text-foreground underline underline-offset-4 hover:text-muted-foreground">
          Back to the blog
        </Link>
      </main>
      <Footer />
    </Workspace>
  );
}
