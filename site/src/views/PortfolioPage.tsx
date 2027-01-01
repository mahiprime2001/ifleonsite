"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "@/lib/router";
import { IntroFacts, PageCta, PageIntro } from "../components/PageIntro";
import { projects } from "../data/projects";

const EASE = [0.22, 1, 0.36, 1] as const;


const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];

/* Work: filter by practice; the grid re-flows with shared-layout animation. */
export default function PortfolioPage() {
  const [category, setCategory] = useState("All");
  const shown = category === "All" ? projects : projects.filter((p) => p.category === category);

  return (
    <>
      <PageIntro
        eyebrow="Our work"
        title={
          <>
            Projects that <em className="text-brand-700">shipped.</em>
          </>
        }
        intro="A selection of client work in DevOps, custom software and smart homes. We only name a client when they agree to it."
        aside={
          <IntroFacts
            items={[
              { value: projects.length, label: "Featured projects" },
              { value: categories.length - 1, label: "Practices" },
              { value: "2023–24", label: "Delivered" },
            ]}
          />
        }
      />

      <section className="pb-8">
        <div className="shell">
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by practice">
            {categories.map((c) => {
              const active = c === category;
              const count = c === "All" ? projects.length : projects.filter((p) => p.category === c).length;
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
        </div>
      </section>

      <section className="pb-8 pt-6">
        <div className="shell">
          <LayoutGroup>
            <motion.ul layout className="grid gap-6 md:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {shown.map((project) => (
                  <motion.li
                    key={project.title}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="surface group relative flex flex-col p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-600/30 hover:shadow-lift md:p-9"
                  >
                    <div className="flex items-center justify-between font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">
                      <span className="text-brand-700">{project.category}</span>
                      <span>
                        {project.year} · {project.duration}
                      </span>
                    </div>
                    <h2 className="mt-5 font-serif text-3xl font-normal leading-tight transition-colors group-hover:text-brand-700">
                      {/* The title's link covers the whole card. */}
                      <Link to={`/portfolio/${project.slug}`} className="after:absolute after:inset-0 after:rounded-2xl after:content-['']">
                        {project.title}
                      </Link>
                    </h2>
                    <p className="mt-2 text-sm text-ink-3">{project.client}</p>
                    <p className="mt-5 leading-relaxed text-ink-2">{project.description}</p>

                    <ul className="mt-6 space-y-2.5 border-t border-line pt-6">
                      {project.results.map((r) => (
                        <li key={r} className="flex gap-2.5 text-[0.95rem] text-ink">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                          {r}
                        </li>
                      ))}
                    </ul>

                    <ul className="mt-auto flex flex-wrap gap-2 pt-7">
                      {project.technologies.map((t) => (
                        <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-ink-3">
                          {t}
                        </li>
                      ))}
                    </ul>
                    <span aria-hidden className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                      View case study
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </LayoutGroup>
        </div>
      </section>

      <PageCta
        title={
          <>
            Your project could be <em className="text-brand-300">next.</em>
          </>
        }
        text="Tell us what you are building and where it hurts today. The first consultation is free."
      />
    </>
  );
}
