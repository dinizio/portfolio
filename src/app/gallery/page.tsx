import type { Metadata } from "next";
import React from "react";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Gallery } from "@/features/gallery/components/Gallery";

export const metadata: Metadata = { title: "Gallery", description: "Explore Mateo Aleman’s gallery." };

export default function GalleryPage() {
  return (
    <Workspace>
      <Header />
      <Gallery />
      <Footer />
    </Workspace>
  );
}
