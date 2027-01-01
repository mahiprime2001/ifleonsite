"use client";

import { ArrowUpRight, Plus } from "lucide-react";
import { PageCta, PageIntro } from "../components/PageIntro";
import { ShopCounter } from "../components/ShopCounter";
import { SectionHeading } from "../components/home/SectionHeading";
import { QUESTIONS, SHOP_FAQS, STEPS } from "../data/shops";
import { Link } from "@/lib/router";

/* For shop owners: the questions they ask every day, what answers each one, a counter to try, and how we start. */
export default function ShopsPage() {
  return (
    <>
      <PageIntro
        eyebrow="For shops"
        title={
          <>
            Know what your shop did <em className="text-brand-700">today.</em>
          </>
        }
        intro="We build billing, stock and staff apps around the way your shop already works. Siri Arts Jewellery runs its shops on ours."
        aside={
          <div className="flex flex-col items-start gap-3 sm:flex-row lg:flex-col">
            <Link to="/book" className="btn-primary">
              Book a free call
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/case-studies/siri" className="btn-secondary">
              Read Siri&apos;s story
            </Link>
          </div>
        }
      />

      <section className="pb-20 md:pb-28">
        <div className="shell">
          <h2 className="sr-only">What we can build for your shop</h2>
          <ul className="border-t border-ink">
            {QUESTIONS.map((item) => (
              <li key={item.title} className="grid gap-x-10 gap-y-3 border-b border-line py-8 md:grid-cols-[1.1fr_1.3fr] md:py-10">
                <p className="font-serif text-3xl leading-tight md:text-4xl">{item.question}</p>
                <div>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 max-w-xl text-lg leading-relaxed text-ink-2">{item.text}</p>
                  <p className="mt-3 flex items-center gap-2 text-sm text-brand-700">
                    <span aria-hidden className="h-2 w-2 rounded-full bg-brand-500" />
                    {item.proof}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="try-the-counter" className="scroll-mt-24 border-y border-line bg-paper-2 py-20 md:py-28">
        <div className="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
          <SectionHeading
            eyebrow="Try it"
            title={
              <>
                Switch the <em className="text-brand-700">internet off.</em>
              </>
            }
            intro="Make a bill, turn the connection off at the top and make another. This is a small example with a made-up shop; yours would have your own items, prices and tax."
          />
          <ShopCounter />
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="How we start"
            title={
              <>
                One counter first, not the <em className="text-brand-700">whole shop.</em>
              </>
            }
          />
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden className="font-serif text-5xl text-brand-300">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-normal">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <h2 className="font-serif text-4xl font-normal leading-[1.04] tracking-tightest md:text-5xl">What shop owners ask</h2>
          <div className="border-t border-line">
            {SHOP_FAQS.map((faq) => (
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
            What takes too long in your <em className="text-brand-300">shop?</em>
          </>
        }
        text="Tell us on a free 30-minute call. We'll say honestly what's worth building and what isn't."
      />
    </>
  );
}
