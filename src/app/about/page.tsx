import type { Metadata } from "next";
import React from "react";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { About } from "@/features/about/components/About";

export const metadata: Metadata = { title: "About", description: "Learn about Mateo Aleman and his interests in software engineering." };

export default function AboutPage() {
  return (
    <Workspace>
      <Header />
      <About />
      <Footer />
    </Workspace>
  );
}
