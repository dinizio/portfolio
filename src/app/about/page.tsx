import React from "react";
import { Workspace } from "@/components/Workspace";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { About } from "@/features/about/components/About";

export default function AboutPage() {
  return (
    <Workspace>
      <Header />
      <About />
      <Footer />
    </Workspace>
  );
}
