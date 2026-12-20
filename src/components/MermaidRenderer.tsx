"use client";

import { useEffect } from "react";

export function MermaidRenderer() {
  useEffect(() => {
    if (!document.querySelector(".mermaid")) return;

    let cancelled = false;

    import("mermaid")
      .then(({ default: mermaid }) => {
        if (cancelled) return;
        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          securityLevel: "loose",
        });
        return mermaid.run();
      })
      .catch((error: unknown) => {
        console.error("Mermaid render error:", error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
