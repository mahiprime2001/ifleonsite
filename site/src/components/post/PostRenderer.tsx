"use client";

import { useEffect, useRef } from "react";
import "highlight.js/styles/github-dark.css";

export type Heading = { id: string; text: string; level: 2 | 3 };

interface PostRendererProps {
  /** The post body as HTML from the dashboard API: already sanitized and syntax-highlighted. */
  html: string;
  /** Called once with the body's h2/h3 headings (each given an id), for a table of contents. */
  onHeadings?: (headings: Heading[]) => void;
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "section";

/* Shows a post's body and makes the Copy buttons on its code blocks work. */
export const PostRenderer = ({ html, onHeadings }: PostRendererProps) => {
  const ref = useRef<HTMLDivElement>(null);

  // Give every h2/h3 an id (so sections can be linked to) and report them for the table of contents.
  useEffect(() => {
    const root = ref.current;
    if (!root || !onHeadings) return;
    const used = new Set<string>();
    const headings = [...root.querySelectorAll<HTMLHeadingElement>("h2, h3")].map((el) => {
      let id = el.id || slugify(el.textContent ?? "");
      for (let n = 2; used.has(id); n++) id = `${slugify(el.textContent ?? "")}-${n}`;
      used.add(id);
      el.id = id;
      el.style.scrollMarginTop = "6rem";
      return { id, text: el.textContent?.trim() ?? "", level: el.tagName === "H2" ? 2 : 3 } as Heading;
    });
    onHeadings(headings.filter((h) => h.text));
  }, [html, onHeadings]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const onClick = async (event: MouseEvent) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>(".code-block-copy");
      if (!button) return;
      const code = button.closest(".code-block")?.querySelector("pre code")?.textContent ?? "";
      try {
        await navigator.clipboard.writeText(code.replace(/\n$/, ""));
        button.textContent = "Copied ✓";
      } catch {
        button.textContent = "Select and press Ctrl+C";
      }
      setTimeout(() => (button.textContent = "Copy"), 1500);
    };
    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, []);

  return (
    <div
      ref={ref}
      className="post-content prose prose-lg max-w-none break-words prose-headings:font-serif prose-headings:font-normal prose-headings:tracking-[-0.015em] prose-headings:text-ink prose-h2:mt-14 prose-h2:text-[2rem] prose-p:text-ink-2 prose-p:leading-[1.8] prose-a:text-brand-700 prose-a:decoration-brand-200 prose-a:underline-offset-4 hover:prose-a:decoration-brand-700 prose-strong:text-ink prose-li:text-ink-2 prose-li:marker:text-brand-600 prose-blockquote:border-l-brand-600 prose-blockquote:font-serif prose-blockquote:text-ink prose-code:rounded prose-code:bg-paper-3 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.88em] prose-code:font-normal prose-code:text-ink prose-code:before:content-none prose-code:after:content-none prose-th:text-ink prose-td:text-ink-2 prose-hr:border-line"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
