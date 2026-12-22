"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowUpRight, Download, Github, Lock, Search, Star } from "lucide-react";
import { Link } from "@/lib/router";
import type { ProjectSummary } from "../lib/api";
import { hasDownloads } from "../lib/downloads";
import { languageColor, languageShares } from "../lib/languages";
import { IntroFacts, PageCta, PageIntro } from "../components/PageIntro";

const EASE = [0.22, 1, 0.36, 1] as const;
const DOWNLOADS = "Downloads";
const monthYear = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/* /projects: featured projects up top, then everything else, filterable by category and searchable. */
export default function ProjectsPage({ projects }: { projects: ProjectSummary[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  // /projects?q=python (e.g. from the Tech stack page) starts with that search.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the query string is only readable after hydration
    if (q) setQuery(q);
  }, []);

  // "Downloads" is a filter of its own: every project that has an app to download.
  const categories = useMemo(
    () => ["All", ...(projects.some(hasDownloads) ? [DOWNLOADS] : []), ...new Set(projects.map((p) => p.category).filter((c): c is string => !!c && c !== DOWNLOADS))],
    [projects],
  );
  const inCategory = (p: ProjectSummary, c: string) => c === "All" || (c === DOWNLOADS ? hasDownloads(p) : p.category === c);
  const languages = new Set(projects.flatMap((p) => Object.keys(p.github?.languages ?? {})));
  const stars = projects.reduce((sum, p) => sum + (p.github?.stars ?? 0), 0);
  const featured = projects.filter((p) => p.featured);

  const q = query.trim().toLowerCase();
  const shown = projects.filter(
    (p) =>
      inCategory(p, category) &&
      (!q ||
        [p.title, p.summary ?? "", p.category ?? "", ...p.tags, ...(p.github?.topics ?? []), ...Object.keys(p.github?.languages ?? {})]
          .join(" ")
          .toLowerCase()
          .includes(q)),
  );

  return (
    <>
      <PageIntro
        eyebrow="Projects"
        title={
          <>
            Things we&apos;ve <em className="text-brand-700">built</em> and shared.
          </>
        }
        intro="AI toolkits, developer tools, web services and products from the IFLEON workbench. Most are open source: read the code, star them, or ask us to build something like them for you."
        aside={
          projects.length > 0 ? (
            <IntroFacts
              items={[
                { value: projects.length, label: "Projects" },
                { value: languages.size, label: "Languages" },
                ...(stars > 0 ? [{ value: stars, label: "GitHub stars" }] : []),
              ]}
            />
          ) : undefined
        }
      />

      {projects.length === 0 ? (
        <section className="pb-24">
          <div className="shell">
            <p className="surface p-10 text-center text-ink-2">Projects are on their way. Meanwhile, browse our code on GitHub.</p>
          </div>
        </section>
      ) : (
        <>
          {featured.length > 0 && (
            <section aria-labelledby="featured-title" className="pb-16">
              <div className="shell">
                <p id="featured-title" className="eyebrow">Featured</p>
                <ul className="mt-6 grid gap-5 md:grid-cols-2">
                  {featured.map((p, i) => (
                    <motion.li
                      key={p.slug}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.6, delay: (i % 2) * 0.08, ease: EASE }}
                    >
                      <FeaturedCard project={p} dark={i === 0} />
                    </motion.li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          <section aria-label="All projects" className="pb-10">
            <div className="shell">
              <div className="flex flex-col gap-4 border-t border-line pt-10 lg:flex-row lg:items-center lg:justify-between">
                <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by category">
                  {categories.map((c) => {
                    const active = c === category;
                    const count = projects.filter((p) => inCategory(p, c)).length;
                    return (
                      <button
                        key={c}
                        role="tab"
                        aria-selected={active}
                        onClick={() => setCategory(c)}
                        className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-all ${
                          active ? "border-brand-700 bg-brand-700 text-white" : "border-line-strong bg-white text-ink-2 hover:border-ink/30 hover:text-ink"
                        }`}
                      >
                        {c} <span className={active ? "text-brand-200" : "text-ink-4"}>{count}</span>
                      </button>
                    );
                  })}
                </div>
                <label className="relative block lg:w-72">
                  <span className="sr-only">Search projects</span>
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-4" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search projects, tools, topics"
                    className="input !rounded-full !py-2.5 pl-10"
                  />
                </label>
              </div>

              <LayoutGroup>
                <motion.ul layout className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {shown.map((p) => (
                      <motion.li
                        key={p.slug}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.4, ease: EASE }}
                      >
                        <ProjectCard project={p} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </motion.ul>
              </LayoutGroup>
              {shown.length === 0 && <p className="mt-10 text-center text-ink-3">Nothing matches that. Try another word or category.</p>}
            </div>
          </section>
        </>
      )}

      <PageCta
        title={
          <>
            Want one of these <em className="text-brand-300">for your team?</em>
          </>
        }
        text="We build and run software like this for businesses. Tell us what you need; the first consultation is free."
      />
    </>
  );
}

function Stats({ project, light = false }: { project: ProjectSummary; light?: boolean }) {
  const g = project.github;
  if (!g) return null;
  return (
    <span className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ${light ? "text-brand-100/70" : "text-ink-3"}`}>
      {g.language && (
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: languageColor(g.language) }} aria-hidden />
          {g.language}
        </span>
      )}
      {g.stars > 0 && (
        <span className="inline-flex items-center gap-1">
          <Star className="h-3 w-3" /> {g.stars}
        </span>
      )}
      {g.pushedAt && <span>Updated {monthYear.format(new Date(g.pushedAt))}</span>}
    </span>
  );
}

/* A thin bar of the repo's languages, like GitHub's. */
function LanguageBar({ project }: { project: ProjectSummary }) {
  const shares = languageShares(project.github?.languages ?? {});
  if (shares.length === 0) return null;
  return (
    <span className="flex h-1.5 overflow-hidden rounded-full bg-paper-3" role="img" aria-label={shares.map(([n, p]) => `${n} ${p}%`).join(", ")}>
      {shares.map(([name, pct]) => (
        <span key={name} style={{ width: `${pct}%`, background: languageColor(name) }} />
      ))}
    </span>
  );
}

function ProjectCard({ project: p }: { project: ProjectSummary }) {
  const tags = (p.github?.topics.length ? p.github.topics : p.tags).slice(0, 4);
  return (
    <article
      data-tilt
      className="surface group relative flex h-full flex-col p-6 transition-shadow duration-300 hover:border-brand-600/30 hover:shadow-lift md:p-7"
    >
      <div className="flex items-center justify-between gap-3 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">
        <span className="text-brand-700">{p.category ?? "Project"}</span>
        <span className="flex items-center gap-2">
          {hasDownloads(p) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-700/10 px-2 py-0.5 text-brand-700">
              <Download className="h-3 w-3" /> App
            </span>
          )}
          {p.private ? (
            <Lock className="h-4 w-4 text-ink-4" aria-label="Private code" />
          ) : (
            p.github && <Github className="h-4 w-4 text-ink-4" aria-label="On GitHub" />
          )}
        </span>
      </div>
      <h2 className="mt-4 font-serif text-2xl leading-tight transition-colors group-hover:text-brand-700">
        {/* The title's link covers the whole card. */}
        <Link to={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:rounded-2xl after:content-['']">
          {p.title}
        </Link>
      </h2>
      {p.summary && <p className="mt-3 line-clamp-3 text-[0.95rem] leading-relaxed text-ink-2">{p.summary}</p>}
      {tags.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <li key={t} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-ink-3">
              {t}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto space-y-3 pt-6">
        <LanguageBar project={p} />
        <Stats project={p} />
      </div>
    </article>
  );
}

function FeaturedCard({ project: p, dark }: { project: ProjectSummary; dark: boolean }) {
  return (
    <article
      className={`group relative flex h-full min-h-[18rem] flex-col justify-between overflow-hidden rounded-[1.75rem] p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift md:p-9 ${
        dark ? "bg-brand-900 text-paper" : "surface"
      }`}
    >
      {dark && <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-600/30 blur-3xl" />}
      <div className="relative">
        <p className={`font-mono text-[0.66rem] uppercase tracking-[0.16em] ${dark ? "text-brand-300" : "text-brand-700"}`}>{p.category ?? "Project"}</p>
        <h2 className={`mt-4 font-serif text-3xl leading-tight md:text-4xl ${dark ? "text-paper" : ""}`}>
          <Link to={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {p.title}
          </Link>
        </h2>
        {p.summary && <p className={`mt-4 max-w-lg leading-relaxed ${dark ? "text-brand-100/80" : "text-ink-2"}`}>{p.summary}</p>}
      </div>
      <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4">
        <Stats project={p} light={dark} />
        <span
          className={`inline-flex items-center gap-1.5 text-sm font-semibold ${dark ? "text-paper" : "text-brand-700"}`}
          aria-hidden
        >
          View project
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
