"use client";

import { ArrowUpRight, Check, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { CallSample } from "../components/CallSample";
import { PageCta, PageIntro } from "../components/PageIntro";
import { EASE, SectionHeading } from "../components/home/SectionHeading";
import { ASSISTANT_FAQS, KINDS, SAFEGUARDS, STEPS } from "../data/assistants";
import { Link } from "@/lib/router";

/* What an assistant from us can do, a call to play, the rules it follows and how we get there. */
export default function AssistantsPage() {
  return (
    <>
      <PageIntro
        eyebrow="AI assistants"
        title={
          <>
            Someone to answer when you <em className="text-brand-700">can&apos;t.</em>
          </>
        }
        intro="We build assistants that talk with your customers on your website and by phone, in English, Telugu and Hindi, and bring in your team when a person is needed."
        aside={
          <div className="flex flex-col items-start gap-3 sm:flex-row lg:flex-col">
            <Link to="/chat" className="btn-primary">
              Talk to ours now
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/book" className="btn-secondary">
              Ask for a phone demo
            </Link>
          </div>
        }
      />

      <section className="pb-8">
        <div className="shell">
          <ul className="grid overflow-hidden rounded-[1.75rem] border border-line bg-white lg:grid-cols-3">
            {KINDS.map((kind, i) => (
              <li key={kind.title} className={`flex flex-col p-7 sm:p-8 ${i > 0 ? "border-t border-line lg:border-l lg:border-t-0" : ""}`}>
                <p className="flex items-center gap-2 text-sm text-ink-2">
                  <span aria-hidden className={`h-2 w-2 rounded-full ${kind.live ? "bg-brand-500" : "border border-ink-3"}`} />
                  {kind.status}
                </p>
                <h2 className="mt-4 font-serif text-3xl font-normal">{kind.title}</h2>
                <p className="mt-4 leading-relaxed text-ink-2">{kind.text}</p>
                <ul className="mt-6 space-y-2.5">
                  {kind.points.map((point) => (
                    <li key={point} className="flex gap-2.5 text-[0.95rem]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
                {kind.link && (
                  <Link to={kind.link.to} className="link-arrow mt-auto pt-8">
                    {kind.link.label}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="sample-call" className="scroll-mt-24 py-20 md:py-28">
        <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              eyebrow="A sample call"
              title={
                <>
                  Short answers, and it knows when to <em className="text-brand-700">stop.</em>
                </>
              }
              intro="These calls show the behaviour we build and test for. The clinic is made up; yours would use your own timings, prices and rules."
            />
          </div>
          <CallSample />
        </div>
      </section>

      <section className="border-y border-line bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="Built in from the start"
            title={
              <>
                Helpful, within <em className="text-brand-700">limits.</em>
              </>
            }
          />
          <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {SAFEGUARDS.map((item) => (
              <li key={item.title} className="border-t border-ink pt-5">
                <h3 className="font-serif text-2xl font-normal">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="How we get there"
            title={
              <>
                Small first, then <em className="text-brand-700">more.</em>
              </>
            }
          />
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
              >
                <span aria-hidden className="font-serif text-5xl text-brand-300">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-normal">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{step.text}</p>
              </motion.li>
            ))}
          </ol>
          <Link to="/case-studies/aria" className="link-arrow mt-12">
            Read how we built Aria, our own
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <h2 className="font-serif text-4xl font-normal leading-[1.04] tracking-tightest md:text-5xl">Before you ask</h2>
          <div className="border-t border-line">
            {ASSISTANT_FAQS.map((faq) => (
              <details key={faq.question} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 font-serif text-xl leading-snug transition-colors hover:text-brand-700 md:text-2xl [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <Plus className="h-5 w-5 shrink-0 text-brand-700 transition-transform duration-300 group-open:rotate-45" aria-hidden />
                </summary>
                <p className="max-w-2xl pb-7 text-lg leading-relaxed text-ink-2">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <PageCta
        title={
          <>
            Which questions do you answer <em className="text-brand-300">every day?</em>
          </>
        }
        text="Bring them to a free 30-minute call, and we'll tell you honestly which ones an assistant should take."
      />
    </>
  );
}
