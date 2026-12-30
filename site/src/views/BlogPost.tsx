"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Link2, Linkedin, ListTree, MessageCircle } from "lucide-react";
import { Link } from "@/lib/router";
import { SITE_URL } from "@/lib/seo";
import { countView, type Post, type PostSummary } from "../lib/api";
import { formatLongDate } from "../lib/format";
import type { TopicNeighbours } from "../lib/topics";
import { PostRenderer, type Heading } from "../components/post/PostRenderer";
import { PageCta } from "../components/PageIntro";

const EASE = [0.22, 1, 0.36, 1] as const;

/*
 * One article, set for reading: a reading-progress rule on top, the body in a centred column, and on
 * wide screens a table of contents (left) and share buttons (right) that stay in view. The previous
 * and next articles on the same topic, then related posts, follow the article.
 */
export const BlogPost = ({ post, related = [], neighbours }: { post: Post; related?: PostSummary[]; neighbours: TopicNeighbours }) => {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const [headings, setHeadings] = useState<Heading[]>([]);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const showToc = headings.length > 1;

  useEffect(() => {
    countView(post.id);
  }, [post.id]);

  return (
    <>
      <motion.div aria-hidden style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[55] h-[3px] origin-left bg-brand-600" />

      <article className="pb-8 pt-32 md:pt-40">
        <header className="mx-auto max-w-3xl px-5 sm:px-8">
          <div>
            <Link to="/blog" className="group inline-flex items-center gap-2 text-sm font-medium text-ink-3 hover:text-ink">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              Journal
            </Link>
            {post.tags.length > 0 && (
              <p className="mt-8 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-brand-700">
                {post.tags.slice(0, 3).map((t) => `#${t}`).join("  ")}
              </p>
            )}
          </div>

          <h1 className="mt-5 overflow-hidden pb-[0.08em] font-serif text-[2.4rem] font-normal leading-[1.08] tracking-tightest sm:text-5xl md:text-6xl">
            <span className="block">{post.title}</span>
          </h1>

          {post.excerpt && (
            <p className="mt-6 text-xl leading-relaxed text-ink-2">
              {post.excerpt}
            </p>
          )}

          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-y border-line py-4 text-sm">
            {[
              { label: "By", value: post.authorName || "IFLEON" },
              { label: "Published", value: formatLongDate(post.publishedAt) },
              { label: "Read", value: `${post.readingMinutes} min` },
              ...(post.viewCount > 0 ? [{ label: "Views", value: String(post.viewCount) }] : []),
            ].map((item) => (
              <div key={item.label} className="flex items-baseline gap-2">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ink-3">{item.label}</dt>
                <dd className="font-medium text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>
        </header>

        {post.coverImageUrl && (
          <div className="mx-auto mt-12 max-w-5xl px-5 sm:px-8">
            {/* Cover images live on the dashboard; plain <img> keeps them out of Next's image optimizer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.coverImageUrl} alt="" className="aspect-[2/1] w-full rounded-[1.5rem] object-cover shadow-lift" />
          </div>
        )}

        <div className="mx-auto mt-12 max-w-3xl px-5 sm:px-8 xl:grid xl:max-w-[1240px] xl:grid-cols-[13rem_minmax(0,46rem)_13rem] xl:justify-between xl:gap-10">
          <aside className="hidden xl:block">
            {showToc && (
              <div className="sticky top-28">
                <TableOfContents headings={headings} />
              </div>
            )}
          </aside>

          <div className="min-w-0">
            {/* Phones and tablets: the contents fold away above the article. */}
            {showToc && (
              <details className="group mb-10 rounded-2xl border border-line bg-white/70 xl:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-ink">
                  <span className="inline-flex items-center gap-2">
                    <ListTree className="h-4 w-4 text-brand-700" /> On this page
                  </span>
                  <span className="font-mono text-xs text-ink-3 transition-transform group-open:rotate-45">+</span>
                </summary>
                <div className="border-t border-line px-5 py-4">
                  <TableOfContents headings={headings} compact />
                </div>
              </details>
            )}

            <PostRenderer html={post.contentHtml} onHeadings={setHeadings} />

            {post.tags.length > 0 && (
              <ul className="mt-14 flex flex-wrap gap-2 border-t border-line pt-8">
                {post.tags.map((t) => (
                  <li key={t} className="rounded-full border border-line-strong bg-white px-3 py-1 text-sm text-ink-2">
                    #{t}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8 xl:hidden">
              <ShareButtons url={url} title={post.title} />
            </div>

            <TopicNav {...neighbours} />
          </div>

          <aside className="hidden xl:block">
            <div className="sticky top-28">
              <ShareButtons url={url} title={post.title} vertical />
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-line bg-paper-2/60 py-20 md:py-28">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Keep reading</p>
                <h2 id="related-title" className="mt-4 font-serif text-3xl font-normal tracking-tightest md:text-5xl">
                  More from the <em className="text-brand-700">journal.</em>
                </h2>
              </div>
              <Link to="/blog" className="link-arrow group">
                All articles
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
            <ul className="mt-12 grid gap-5 md:grid-cols-3">
              {related.map((r, i) => (
                <motion.li
                  key={r.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
                >
                  <Link
                    to={`/blog/${r.slug}`}
                    data-tilt
                    className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-600/30 hover:shadow-lift md:p-7"
                  >
                    <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">
                      {formatLongDate(r.publishedAt)}
                      {r.tags[0] ? ` · ${r.tags[0]}` : ""}
                    </p>
                    <h3 className="mt-3 flex-1 font-serif text-xl leading-snug transition-colors group-hover:text-brand-700 md:text-2xl">
                      {r.title}
                    </h3>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                      Read
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <PageCta
        title={
          <>
            Want this done <em className="text-brand-300">for you?</em>
          </>
        }
        text="We build and run systems like the one in this article. The first consultation is free."
      />
    </>
  );
};

/* Previous (older) and next (newer) article on the same topic. A side without one is left out. */
function TopicNav({ topic, previous, next }: TopicNeighbours) {
  if (!previous && !next) return null;
  return (
    <nav aria-labelledby="topic-nav-title" className="mt-14 border-t border-line pt-8">
      <p id="topic-nav-title" className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">
        More on {topic}
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {previous && <TopicLink post={previous} direction="previous" />}
        {next && <TopicLink post={next} direction="next" />}
      </div>
    </nav>
  );
}

function TopicLink({ post, direction }: { post: PostSummary; direction: "previous" | "next" }) {
  const isNext = direction === "next";
  const Arrow = isNext ? ArrowRight : ArrowLeft;
  return (
    <Link
      to={`/blog/${post.slug}`}
      rel={isNext ? "next" : "prev"}
      className={`group flex flex-col rounded-2xl border border-line bg-white p-5 transition-colors hover:border-brand-600/40 ${isNext ? "sm:col-start-2 sm:items-end sm:text-right" : ""}`}
    >
      <span className={`inline-flex items-center gap-2 text-sm font-semibold text-brand-700 ${isNext ? "flex-row-reverse self-start sm:self-end" : ""}`}>
        <Arrow aria-hidden className={`h-4 w-4 transition-transform ${isNext ? "group-hover:translate-x-0.5" : "group-hover:-translate-x-0.5"}`} />
        {isNext ? "Next" : "Previous"}
      </span>
      <span className="mt-2 font-serif text-lg leading-snug text-ink transition-colors group-hover:text-brand-700">
        {post.title}
      </span>
    </Link>
  );
}

/* The article's sections; the one being read is highlighted as you scroll. */
function TableOfContents({ headings, compact = false }: { headings: Heading[]; compact?: boolean }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav aria-label="On this page">
      {!compact && <p className="mb-4 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">On this page</p>}
      <ol className={`space-y-0.5 ${compact ? "" : "border-l border-line"}`}>
        {headings.map((h) => {
          const isActive = h.id === active;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                className={`relative block py-1.5 text-sm leading-snug transition-colors ${compact ? "" : "-ml-px border-l pl-4"} ${
                  h.level === 3 ? (compact ? "pl-4" : "pl-7") : ""
                } ${
                  isActive
                    ? `font-medium text-brand-700 ${compact ? "" : "border-brand-600"}`
                    : `text-ink-3 hover:text-ink ${compact ? "" : "border-transparent"}`
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* Copy the link, or share to LinkedIn / WhatsApp. */
function ShareButtons({ url, title, vertical = false }: { url: string; title: string; vertical?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt("Copy this link", url);
    }
  };
  const button =
    "inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-4 py-2 text-sm font-medium text-ink-2 transition hover:border-brand-600/40 hover:text-brand-700";
  return (
    <div className={vertical ? "" : "flex flex-wrap items-center gap-3"}>
      <p className={`font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3 ${vertical ? "mb-4" : ""}`}>Share</p>
      <div className={`flex gap-2 ${vertical ? "flex-col items-start" : "flex-wrap"}`}>
        <button type="button" onClick={copy} className={button}>
          {copied ? <Check className="h-4 w-4 text-brand-600" /> : <Link2 className="h-4 w-4" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
        </button>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className={button}>
          <Linkedin className="h-4 w-4" /> LinkedIn
        </a>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={button}>
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
      </div>
    </div>
  );
}
