import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PageCta } from "@/components/PageIntro";
import { getProject, projects } from "@/data/projects";
import { DEFAULT_IMAGE, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return { title: "Project not found | IFLEON", robots: { index: false, follow: true } };
  const title = `${project.title} | IFLEON case study`;
  return {
    title: { absolute: title },
    description: `${project.description} ${project.results[0]}.`,
    alternates: { canonical: `/portfolio/${project.slug}` },
    openGraph: { type: "article", title, description: project.description, url: `/portfolio/${project.slug}`, images: [DEFAULT_IMAGE] },
  };
}

/* One client project, in full: who it was for, what we built, what it achieved, and what with. */
export default async function ProjectPage({ params }: PageProps<"/portfolio/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];

  const facts = [
    { label: "Client", value: project.client },
    { label: "Practice", value: project.category },
    { label: "Year", value: project.year },
    { label: "Duration", value: project.duration },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.description,
          url: `${SITE_URL}/portfolio/${project.slug}`,
          dateCreated: project.year,
          keywords: project.technologies.join(", "),
          creator: ORGANIZATION,
        })}
      />

      <article className="pb-8 pt-32 md:pt-40">
        <header className="shell">
          <Link href="/portfolio" className="group inline-flex items-center gap-2 text-sm font-medium text-ink-3 hover:text-ink">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            All work
          </Link>
          <p className="eyebrow mt-10">Case study · {project.category}</p>
          <h1 className="mt-5 max-w-4xl font-serif text-[2.6rem] font-normal leading-[1.04] tracking-tightest sm:text-6xl md:text-7xl">
            {project.title}
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-2">{project.description}</p>

          <dl className="mt-12 grid grid-cols-2 border-y border-line md:grid-cols-4">
            {facts.map((f, i) => (
              <div key={f.label} className={`py-5 ${i % 2 === 1 ? "pl-5 md:pl-6" : ""} ${i > 0 ? "md:border-l md:border-line md:pl-6" : ""} ${i >= 2 ? "border-t border-line md:border-t-0" : ""}`}>
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ink-3">{f.label}</dt>
                <dd className="mt-2 font-serif text-xl text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <section aria-labelledby="results-title" className="shell mt-20 md:mt-28">
          <p className="eyebrow">Outcome</p>
          <h2 id="results-title" className="mt-4 font-serif text-3xl font-normal tracking-tightest md:text-5xl">
            What it <em className="text-brand-700">achieved.</em>
          </h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {project.results.map((r, i) => (
              <li
                key={r}
                className={`flex flex-col justify-between gap-10 rounded-2xl p-7 md:p-8 ${
                  i === 0 ? "bg-brand-900 text-paper shadow-lift" : "surface"
                }`}
              >
                <span className={`grid h-10 w-10 place-items-center rounded-full ${i === 0 ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-700"}`}>
                  <Check className="h-5 w-5" />
                </span>
                <p className={`font-serif text-2xl leading-snug ${i === 0 ? "text-paper" : "text-ink"}`}>{r}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="stack-title" className="shell mt-20 grid gap-10 border-t border-line pt-14 md:mt-24 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Built with</p>
            <h2 id="stack-title" className="mt-4 font-serif text-3xl font-normal tracking-tightest">The stack.</h2>
          </div>
          <div>
            <ul className="flex flex-wrap gap-2.5">
              {project.technologies.map((t) => (
                <li key={t} className="rounded-full border border-line-strong bg-white px-4 py-2 text-sm text-ink-2 shadow-soft">
                  {t}
                </li>
              ))}
            </ul>
            <Link href={`/services#${project.serviceId}`} className="link-arrow group mt-8">
              How we approach {project.category.toLowerCase()} work
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>
      </article>

      {next && next.slug !== project.slug && (
        <nav aria-label="Next project" className="mt-16 border-t border-line">
          <Link href={`/portfolio/${next.slug}`} className="group shell flex items-center justify-between gap-6 py-14 md:py-20">
            <span className="min-w-0">
              <span className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">Next case study · {next.category}</span>
              <span className="mt-3 block font-serif text-3xl leading-tight transition-colors group-hover:text-brand-700 md:text-5xl">
                {next.title}
              </span>
            </span>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line-strong transition-all duration-300 group-hover:border-brand-700 group-hover:bg-brand-700 group-hover:text-white md:h-16 md:w-16">
              <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </nav>
      )}

      <PageCta
        title={
          <>
            Have something <em className="text-brand-300">similar?</em>
          </>
        }
        text="Tell us what you are building and where it hurts today. The first consultation is free."
      />
    </>
  );
}
