import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, ArrowUpRight, Github, Star } from "lucide-react";
import { PageCta } from "@/components/PageIntro";
import { PostRenderer } from "@/components/post/PostRenderer";
import { getProject } from "@/lib/content";
import { languageColor, languageShares } from "@/lib/languages";
import { DEFAULT_IMAGE, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts

/* One fetch per request, shared by generateMetadata and the page. */
const loadProject = cache(getProject);
const longDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = await loadProject((await params).slug);
  if (!project) return { title: "Project not found | IFLEON", robots: { index: false, follow: true } };
  const title = `${project.title} | IFLEON Projects`;
  const description = project.summary ?? `${project.title}, a project by IFLEON.`;
  return {
    title: { absolute: title },
    description,
    keywords: [...project.tags, ...(project.github?.topics ?? [])],
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { type: "article", title, description, url: `/projects/${project.slug}`, images: [project.imageUrl || DEFAULT_IMAGE] },
  };
}

/* One project: what it is, its links, the language mix and facts from GitHub, then the write-up (often the README). */
export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = await loadProject((await params).slug);
  if (!project) notFound();
  const g = project.github;
  const shares = languageShares(g?.languages ?? {}, 6);
  const facts = [
    g?.language && { label: "Main language", value: g.language },
    g && { label: "Stars", value: String(g.stars) },
    g?.license && { label: "Licence", value: g.license },
    g?.pushedAt && { label: "Last updated", value: longDate.format(new Date(g.pushedAt)) },
  ].filter((f): f is { label: string; value: string } => !!f);
  const tags = [...new Set([...(g?.topics ?? []), ...project.tags])].slice(0, 10);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "SoftwareSourceCode",
          name: project.title,
          description: project.summary ?? undefined,
          url: `${SITE_URL}/projects/${project.slug}`,
          codeRepository: project.repoUrl ?? undefined,
          programmingLanguage: g?.language ?? undefined,
          license: g?.license ?? undefined,
          keywords: tags.join(", ") || undefined,
          author: ORGANIZATION,
        })}
      />

      <article className="pb-8 pt-32 md:pt-40">
        <header className="shell">
          <Link href="/projects" className="group inline-flex items-center gap-2 text-sm font-medium text-ink-3 hover:text-ink">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            All projects
          </Link>
          <p className="eyebrow mt-10">{project.category ?? "Project"}</p>
          <h1 className="mt-5 max-w-4xl font-serif text-[2.6rem] font-normal leading-[1.04] tracking-tightest sm:text-6xl md:text-7xl">
            {project.title}
          </h1>
          {project.summary && <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-2">{project.summary}</p>}

          <div className="mt-9 flex flex-wrap items-center gap-3">
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary group">
                <Github className="h-4 w-4" /> View the code
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary group">
                See it live
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
            {g && g.stars > 0 && (
              <span className="inline-flex items-center gap-1.5 text-sm text-ink-3">
                <Star className="h-4 w-4" /> {g.stars} on GitHub
              </span>
            )}
          </div>

          {facts.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 border-y border-line md:grid-cols-4">
              {facts.map((f, i) => (
                <div
                  key={f.label}
                  className={`py-5 ${i % 2 === 1 ? "pl-5 md:pl-6" : ""} ${i > 0 ? "md:border-l md:border-line md:pl-6" : ""} ${i >= 2 ? "border-t border-line md:border-t-0" : ""}`}
                >
                  <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ink-3">{f.label}</dt>
                  <dd className="mt-2 font-serif text-xl text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </header>

        {project.imageUrl && (
          <div className="shell mt-12">
            {/* Images live on the dashboard; plain <img> keeps them out of Next's image optimizer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.imageUrl} alt="" className="aspect-[2/1] w-full rounded-[1.5rem] border border-line object-cover shadow-lift" />
          </div>
        )}

        <div className="shell mt-14 grid gap-12 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
          <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
            {shares.length > 0 && (
              <div>
                <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">Languages</p>
                <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-paper-3">
                  {shares.map(([name, pct]) => (
                    <span key={name} style={{ width: `${pct}%`, background: languageColor(name) }} />
                  ))}
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-ink-2">
                  {shares.map(([name, pct]) => (
                    <li key={name} className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: languageColor(name) }} aria-hidden />
                        {name}
                      </span>
                      <span className="font-mono text-xs text-ink-4">{pct}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {tags.length > 0 && (
              <div>
                <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">Topics</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <li key={t} className="rounded-full border border-line-strong bg-white px-3 py-1 text-xs text-ink-2">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>

          <div className="min-w-0">
            {project.bodyHtml ? (
              <PostRenderer html={project.bodyHtml} />
            ) : (
              <p className="text-lg text-ink-2">
                The full write-up is on its way.{" "}
                {project.repoUrl && (
                  <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="link-arrow">
                    Read the code on GitHub <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </p>
            )}
          </div>
        </div>
      </article>

      <PageCta
        title={
          <>
            Need something <em className="text-brand-300">like this?</em>
          </>
        }
        text="We build, ship and run software like this for businesses. The first consultation is free."
      />
    </>
  );
}
