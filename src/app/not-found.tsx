import type { Metadata } from "next";
import Link from "next/link";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <Workspace>
      <Header />
      <main className="flex-1 flex flex-col items-start justify-center gap-4 px-6 py-8">
        <p className="text-sm font-medium text-primary tabular-nums">404</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Page not found</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          The page you are looking for does not exist, may have moved, or the link could be incorrect.
        </p>
        <Link href="/" className="text-sm text-foreground underline underline-offset-4 hover:text-primary">
          Back to main page
        </Link>
      </main>
      <Footer />
    </Workspace>
  );
}
