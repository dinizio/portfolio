import type { Metadata } from "next";
import React from "react";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StructuredData } from "@/components/StructuredData";
import { About } from "@/features/about/components/About";
import { buildPageMetadata, buildPersonJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Mateo Aleman — Software Engineering Student",
  description:
    "Learn about Mateo Aleman, a Software Engineering student at UPC interested in low-level programming, operating systems, Linux, and software architecture.",
  path: "/about",
  absoluteTitle: true,
  keywords: ["Mateo Aleman", "about", "software engineering", "UPC", "Linux", "Rust"],
});

export default function AboutPage() {
  return (
    <Workspace>
      <StructuredData data={[buildPersonJsonLd()]} />
      <Header />
      <About />
      <Footer />
    </Workspace>
  );
}
