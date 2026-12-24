"use client";

import { useLayoutEffect, useRef } from "react";

interface PostProseHtmlProps {
  html: string;
  renderMermaid: boolean;
}

export function PostProseHtml({ html, renderMermaid }: PostProseHtmlProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!renderMermaid || !rootRef.current) return;

    let active = true;

    import("mermaid")
      .then(async ({ default: mermaid }) => {
        if (!active || !rootRef.current) return;

        const nodes = rootRef.current.querySelectorAll(".mermaid:not([data-processed])");
        if (nodes.length === 0) return;

        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          securityLevel: "loose",
        });

        await mermaid.run({
          nodes: Array.from(nodes).filter((node): node is HTMLElement => node instanceof HTMLElement),
        });
      })
      .catch((error: unknown) => {
        console.error("Mermaid render error:", error);
      });

    return () => {
      active = false;
    };
  }, [html, renderMermaid]);

  return (
    <div
      ref={rootRef}
      className="prose prose-neutral dark:prose-invert max-w-none text-base text-foreground leading-relaxed font-light flex flex-col gap-4"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}