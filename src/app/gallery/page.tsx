import type { Metadata } from "next";
import React from "react";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StructuredData } from "@/components/StructuredData";
import { Gallery } from "@/features/gallery/components/Gallery";
import { listGallery } from "@/features/gallery/loaders";
import { absoluteUrl, buildPageMetadata, buildWebsiteJsonLd, toIsoDate } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Gallery",
  description:
    "Talks, conferences, and community moments from Mateo Aleman's work in Rust, FOSS, and software engineering.",
  path: "/gallery",
  keywords: ["Mateo Aleman", "gallery", "Rust", "UTEC", "FOSS", "speaker"],
});

export default function GalleryPage() {
  const galleryItems = listGallery();
  const galleryUrl = absoluteUrl("/gallery");
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Gallery",
    description:
      "Talks, conferences, and community moments from Mateo Aleman's work in Rust, FOSS, and software engineering.",
    itemListElement: galleryItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.title,
      ...(galleryUrl ? { url: galleryUrl } : {}),
      ...(toIsoDate(item.date) ? { datePublished: toIsoDate(item.date) } : {}),
    })),
  };

  return (
    <Workspace>
      <StructuredData data={[buildWebsiteJsonLd(), itemList]} />
      <Header />
      <Gallery galleryItems={galleryItems} />
      <Footer />
    </Workspace>
  );
}
