import React from "react";
import { AUTHOR } from "@/lib/seo";
import { ProfileImage } from "./ProfileImage";

const onlineAliases =
  AUTHOR.handle.replace(/^@/, "").toLowerCase() === AUTHOR.username.toLowerCase()
    ? [AUTHOR.handle]
    : [AUTHOR.username, AUTHOR.handle];

const BIOGRAPHY_PARAGRAPHS = [
  "I’m a Software Engineering student at Universidad Peruana de Ciencias Aplicadas (UPC), with a strong interest in low-level programming, operating systems, and software architecture.",
  "My curiosity about technology has driven me to explore how systems work internally, from programming languages and memory management to Linux system administration.",
  "Through self-directed learning and hands-on experimentation, I aim to deepen my technical knowledge and build efficient, secure, and maintainable software.",
];

export function About() {
  return (
    <main className="flex-1 px-6 py-8">
      <article className="mx-auto flex w-full max-w-4xl flex-col gap-8 py-4">
        <div className="flex flex-col gap-2">
          <h1 className="sr-only">About Mateo Aleman</h1>
          <p className="text-sm text-muted-foreground">
            Also known online as{" "}
            {onlineAliases.map((alias, index) => (
              <React.Fragment key={alias}>
                {index > 0 && (index === onlineAliases.length - 1 ? " and " : ", ")}
                {alias === AUTHOR.handle ? (
                  <a
                    href={AUTHOR.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline underline-offset-4 hover:text-muted-foreground"
                  >
                    {alias}
                  </a>
                ) : (
                  <span className="text-foreground">{alias}</span>
                )}
              </React.Fragment>
            ))}
            .
          </p>
        </div>

        <section className="text-lg font-light leading-relaxed text-foreground hyphens-auto text-justify">
          <div className="mb-8 lg:float-right lg:ml-8 lg:mb-4 lg:w-[280px] lg:shrink-0">
            <ProfileImage className="mx-auto w-full max-w-[320px] aspect-[1017/1342] lg:max-w-none" />
          </div>

          <div className="space-y-6">
            {BIOGRAPHY_PARAGRAPHS.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
