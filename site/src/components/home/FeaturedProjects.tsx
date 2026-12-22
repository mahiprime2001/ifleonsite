"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Github, Star } from "lucide-react";
import { Link } from "@/lib/router";
import type { ProjectSummary } from "@/lib/api";
import { languageColor } from "@/lib/languages";
import { EASE, SectionHeading } from "./SectionHeading";

/* Home page: up to four featured projects from the dashboard (ifleon.com/projects), as cards. */
export function FeaturedProjects({ projects }: { projects: ProjectSummary[] }) {
  if (projects.length === 0) return null;
  return (
    <section className="py-24 md:py-32">
      <div className="shell">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Open source"
            title={
              <>
                Built in the <em className="text-brand-700">open.</em>
              </>
            }
            intro="Toolkits, services and products we've built and published. Read the code, or ask us to build something like it for you."
          />
          <Link to="/projects" className="link-arrow group shrink-0">
            All projects
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((p, i) => (
            <motion.li
              key={p.slug}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.6, delay: i * 0.07, ease: EASE }}
            >
              <article
                data-tilt
                className={`group relative flex h-full flex-col rounded-2xl p-6 shadow-soft transition-shadow duration-300 hover:shadow-lift ${
                  i === 0 ? "bg-brand-900 text-paper" : "surface"
                }`}
              >
                <div className={`flex items-center justify-between font-mono text-[0.64rem] uppercase tracking-[0.16em] ${i === 0 ? "text-brand-300" : "text-brand-700"}`}>
                  <span>{p.category ?? "Project"}</span>
                  {p.github && <Github className={`h-4 w-4 ${i === 0 ? "text-brand-300" : "text-ink-4"}`} aria-label="On GitHub" />}
                </div>
                <h3 className={`mt-4 font-serif text-2xl leading-tight ${i === 0 ? "text-paper" : "transition-colors group-hover:text-brand-700"}`}>
                  {/* The title's link covers the whole card. */}
                  <Link to={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:rounded-2xl after:content-['']">
                    {p.title}
                  </Link>
                </h3>
                {p.summary && <p className={`mt-3 line-clamp-3 text-sm leading-relaxed ${i === 0 ? "text-brand-100/80" : "text-ink-2"}`}>{p.summary}</p>}
                {p.github && (
                  <p className={`mt-auto flex items-center gap-4 pt-6 text-xs ${i === 0 ? "text-brand-100/70" : "text-ink-3"}`}>
                    {p.github.language && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: languageColor(p.github.language) }} aria-hidden />
                        {p.github.language}
                      </span>
                    )}
                    {p.github.stars > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3" /> {p.github.stars}
                      </span>
                    )}
                  </p>
                )}
              </article>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
