import React from "react";
import { GitHub } from "@/components/icons/GitHub";
import { AUTHOR } from "@/lib/seo";

export function Footer() {
  return (
    <footer className="w-full flex items-center justify-between p-6 mt-auto">
      <span className="text-sm text-muted-foreground">
        {AUTHOR.name} (
        <a
          href="https://x.com/mateoaleman"
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground hover:text-muted-foreground transition-colors duration-200"
        >
          https://x.com/mateoaleman
        </a>
        )
      </span>
      <a
        href="https://github.com/zGIKS/portfolio"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
      >
        <GitHub className="size-4" />
        <span>source</span>
      </a>
    </footer>
  );
}
