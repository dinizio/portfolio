import React from "react";
import { Marked, type Tokens } from "marked";
import { gfmHeadingId } from "marked-gfm-heading-id";
import { MermaidRenderer } from "@/components/MermaidRenderer";

interface PostContentProps {
  content: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value);
}

const markedInstance = new Marked();
markedInstance.use(gfmHeadingId());
markedInstance.use({
  renderer: {
    code({ text, lang }: Tokens.Code) {
      if (lang === "mermaid") {
        return `<div class="mermaid py-4 flex justify-center">${text}</div>`;
      }
      return `<pre><code class="language-${escapeAttribute(lang || "text")}">${escapeHtml(text)}</code></pre>`;
    },
    image({ href, title, text }: Tokens.Image) {
      const alt = escapeAttribute(text);
      if (!href || !/^(https?:\/\/|\/)/i.test(href)) return alt;
      const titleAttribute = title ? ` title="${escapeAttribute(title)}"` : "";
      return `<img src="${escapeAttribute(href)}" alt="${alt}"${titleAttribute} loading="lazy" decoding="async">`;
    },
  },
});

export function PostContent({ content }: PostContentProps) {
  const htmlContent = markedInstance.parse(content) as string;

  return (
    <>
      <div
        className="prose prose-neutral dark:prose-invert max-w-none text-base text-foreground leading-relaxed font-light flex flex-col gap-4"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
      {htmlContent.includes('class="mermaid"') && <MermaidRenderer />}
    </>
  );
}
