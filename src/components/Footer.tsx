import React from "react";
import { GitHub } from "@/components/icons/GitHub";
import { X } from "@/components/icons/X";
import { AUTHOR } from "@/lib/seo";

export function Footer() {
  return (
    <footer className="w-full flex items-center justify-between p-6 mt-auto">
      <span className="text-sm text-muted-foreground">
        <a
          href="https://x.com/mateoaleman"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors duration-200"
        >
          <X className="size-3.5" />
          <span>{AUTHOR.name}</span>
        </a>
      </span>
      <a
        href="https://github.com/dinizio/portfolio"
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
