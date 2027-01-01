"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/router";
import { IntroFacts, PageCta, PageIntro } from "../components/PageIntro";

const EASE = [0.22, 1, 0.36, 1] as const;

const caseStudies = [
  {
    title: "Cloud cost optimisation for a startup",
    industry: "SaaS / Startup",
    problem: "High cloud costs from unoptimised infrastructure and no monitoring.",
    solution: "Restructured cloud resources, introduced cost monitoring and optimised compute usage.",
    outcome: "Clear cost visibility and a significantly more efficient cloud setup.",
  },
  {
    title: "Security hardening for internal systems",
    industry: "Enterprise IT",
    problem: "Security and compliance needed to improve across many Linux servers.",
    solution: "Implemented hardening, access controls and monitoring best practices.",
    outcome: "A stronger security posture and more confidence in daily operations.",
  },
  {
    title: "AI automation for data processing",
    industry: "Data & Analytics",
    problem: "Manual data processing workflows were slow and error-prone.",
    solution: "Designed an AI-assisted pipeline to process and validate data automatically.",
    outcome: "Faster processing and far less manual effort.",
  },
  {
    title: "DevOps pipeline modernisation",
    industry: "Software Development",
    problem: "Slow releases and inconsistent deployments across the team.",
    solution: "Introduced CI/CD pipelines, automated testing and containerised deployments.",
    outcome: "More reliable releases and faster development cycles.",
  },
];

const STAGES = [
  { key: "problem", label: "Problem" },
  { key: "solution", label: "What we did" },
  { key: "outcome", label: "Outcome" },
] as const;

/* Each case reads left to right: problem, what we did, outcome; a rule draws across as it enters. */
export default function CaseStudiesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Case studies"
        title={
          <>
            How we <em className="text-brand-700">think</em>, case by case.
          </>
        }
        intro="Short write-ups of real engagements: the problem we were handed, what we changed and what it led to. We only name a client when they agree to it."
        aside={<IntroFacts items={[{ value: caseStudies.length + 3, label: "Case studies" }, { value: "3", label: "Named" }]} />}
      />

      <section className="pb-20 md:pb-28">
        <div className="shell">
          <Link
            to="/case-studies/aria"
            className="group grid gap-8 rounded-[2rem] bg-brand-900 px-7 py-10 text-paper transition-colors hover:bg-brand-950 md:grid-cols-[1.4fr_1fr] md:items-end md:px-14 md:py-14"
          >
            <span>
              <span className="text-sm text-brand-200">Our own project, live on this site</span>
              <span className="mt-3 block font-serif text-4xl leading-[1.05] md:text-5xl">Aria, our website&apos;s front desk</span>
            </span>
            <span>
              <span className="block leading-relaxed text-brand-100/85">
                She answers visitors in English, Telugu and Hindi and arranges calls with our team. Read how we built her and what we had to fix.
              </span>
              <span className="mt-5 inline-flex items-center gap-1.5 font-semibold">
                Read the full story
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </span>
          </Link>

          {/* Clients who agreed to be named. Amar's entry has no page of its own until there's more to tell. */}
          <div className="mt-6 grid gap-6 md:grid-cols-[1.4fr_1fr]">
            <Link
              to="/case-studies/siri"
              className="surface group flex flex-col p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-600/30 hover:shadow-lift md:p-12"
            >
              <span className="text-sm text-brand-700">Siri Arts Jewellery</span>
              <span className="mt-3 block font-serif text-3xl leading-tight md:text-4xl">Billing that keeps going when the internet doesn&apos;t</span>
              <span className="mt-5 block leading-relaxed text-ink-2">
                Billing at the counter, stock and staff in the office, and the whole day on the owner&apos;s phone.
              </span>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-7 font-semibold text-brand-700">
                Read the full story
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
            <div className="rounded-2xl border border-line bg-paper-2 p-7 md:p-12">
              <p className="text-sm text-brand-700">Amar Global Consultancy</p>
              <h2 className="mt-3 font-serif text-3xl font-normal leading-tight md:text-4xl">A website that looks the part</h2>
              <p className="mt-5 leading-relaxed text-ink-2">
                We worked on the look of their website and on its contact forms, so that visitors can write to them straight from the page.
              </p>
              <p className="mt-5 font-serif text-xl leading-snug text-ink">&ldquo;The design looks good.&rdquo;</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-8">
        <div className="shell space-y-20 md:space-y-28">
          {caseStudies.map((study, i) => (
            <motion.article
              key={study.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:gap-8">
                <span className="font-mono text-xs text-ink-4">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-brand-700">{study.industry}</p>
                  <h2 className="mt-2 font-serif text-3xl font-normal leading-tight md:text-5xl">{study.title}</h2>
                </div>
              </div>

              <div className="relative mt-10 md:ml-14">
                <motion.div
                  aria-hidden
                  className="absolute left-0 right-0 top-0 h-px origin-left bg-brand-600"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
                />
                <div className="grid border-t border-line md:grid-cols-3">
                  {STAGES.map((stage, s) => (
                    <motion.div
                      key={stage.key}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-20px" }}
                      transition={{ duration: 0.6, delay: 0.3 + s * 0.15, ease: EASE }}
                      className={`py-6 md:py-8 ${s > 0 ? "border-t border-line md:border-l md:border-t-0 md:pl-8" : ""} md:pr-8`}
                    >
                      <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">{stage.label}</p>
                      <p className={`mt-3 leading-relaxed ${stage.key === "outcome" ? "font-serif text-xl text-ink" : "text-ink-2"}`}>
                        {study[stage.key]}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <PageCta
        title={
          <>
            Have a problem like <em className="text-brand-300">these?</em>
          </>
        }
        text="Share it in a few lines. We will tell you how we would approach it on a free call."
      />
    </>
  );
}
