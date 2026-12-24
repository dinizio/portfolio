"use client";

import { useLayoutEffect, useRef } from "react";

interface PostProseHtmlProps {
  html: string;
  renderMermaid: boolean;
}

// Mermaid renders mutate shared global state and the DOM nodes themselves, so runs must never overlap
// (React Strict Mode mounts effects twice in dev, which otherwise races on the same nodes).
let mermaidQueue: Promise<void> = Promise.resolve();

function describeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object") {
    const { str, message, hash } = error as { str?: string; message?: string; hash?: unknown };
    return str ?? message ?? JSON.stringify(hash ?? error);
  }
  return String(error);
}

async function renderMermaidNodes(root: HTMLElement, isActive: () => boolean): Promise<void> {
  const { default: mermaid } = await import("mermaid");
  if (!isActive()) return;

  const nodes = Array.from(root.querySelectorAll<HTMLElement>(".mermaid:not([data-processed])"));
  if (nodes.length === 0) return;

  mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "loose" });

  // Render one by one so a single invalid diagram cannot prevent the others from rendering.
  for (const node of nodes) {
    if (!isActive() || !node.isConnected) return;
    try {
      await mermaid.run({ nodes: [node], suppressErrors: false });
    } catch (error: unknown) {
      console.error(`Mermaid render error: ${describeError(error)}`);
    }
  }
}

export function PostProseHtml({ html, renderMermaid }: PostProseHtmlProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!renderMermaid || !root) return;

    let active = true;
    mermaidQueue = mermaidQueue
      .then(() => renderMermaidNodes(root, () => active))
      .catch((error: unknown) => {
        console.error(`Mermaid render error: ${describeError(error)}`);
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