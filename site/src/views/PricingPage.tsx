"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { PageCta, PageIntro } from "../components/PageIntro";
import { PriceBuilder } from "../components/PriceBuilder";
import { DEFAULT_PLANS, DEFAULT_PRICES, DEFAULT_STEPS, type Plan, type Price, type Step } from "../data/pages";

const EASE = [0.22, 1, 0.36, 1] as const;

/*
 * Starting prices with extras to tick, engagement models as ruled columns (one highlighted), then how
 * a price is reached. All come from the dashboard (Website → Pages); the built-in text otherwise.
 */
export default function PricingPage({
  prices = DEFAULT_PRICES,
  plans = DEFAULT_PLANS,
  steps = DEFAULT_STEPS,
}: {
  prices?: Price[];
  plans?: Plan[]; steps?: Step[] }) {
  return (
    <>
      <PageIntro
        eyebrow="Pricing"
        title={
          <>
            Start small. Add what you <em className="text-brand-700">need.</em>
          </>
        }
        intro="Pick the basic version and add features as you need them. Most prices are negotiable, and you get the final one in writing before any work starts."
      />

      {prices.length > 0 && (
        <section aria-labelledby="prices-title" className="pb-20 md:pb-28">
          <div className="shell">
            <h2 id="prices-title" className="sr-only">
              Starting prices
            </h2>
            <PriceBuilder prices={prices} />
          </div>
        </section>
      )}

      <section aria-labelledby="models-title" className="pb-8">
        <div className="shell">
          <h2 id="models-title" className="mb-10 font-serif text-4xl font-normal leading-[1.04] tracking-tightest md:text-5xl">
            Ways to work with us
          </h2>
          <div className="grid overflow-hidden rounded-[1.75rem] border border-line bg-white md:grid-cols-2 xl:grid-cols-4">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
                className={`relative flex flex-col p-8 ${i > 0 ? "border-t border-line md:border-t-0" : ""} ${
                  i % 2 === 1 ? "md:border-l md:border-line" : ""
                } ${i >= 2 ? "md:border-t md:border-line xl:border-t-0" : ""} ${i > 0 ? "xl:border-l xl:border-line" : ""} ${
                  plan.featured ? "bg-brand-900 text-paper" : ""
                }`}
              >
                {plan.featured && (
                  <span className="absolute right-6 top-6 rounded-full bg-brand-700 px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-brand-100">
                    Best for ongoing work
                  </span>
                )}
                <p className={`font-mono text-[0.66rem] uppercase tracking-[0.16em] ${plan.featured ? "text-brand-300" : "text-ink-3"}`}>
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className={`mt-4 font-serif text-3xl font-normal ${plan.featured ? "text-paper" : ""}`}>{plan.title}</h3>
                <p className={`mt-1 text-sm ${plan.featured ? "text-brand-200" : "text-brand-700"}`}>{plan.subtitle}</p>
                <p className={`mt-5 leading-relaxed ${plan.featured ? "text-brand-100/85" : "text-ink-2"}`}>{plan.description}</p>
                <ul className="mt-6 space-y-2.5">
                  {plan.points.map((p) => (
                    <li key={p} className={`flex gap-2.5 text-[0.95rem] ${plan.featured ? "text-paper" : "text-ink"}`}>
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${plan.featured ? "text-brand-300" : "text-brand-600"}`} />
                      {p}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell">
          <p className="eyebrow">How pricing works</p>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {steps.map((step, i) => (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: EASE }}
                className="border-t border-ink pt-6"
              >
                <span className="font-serif text-5xl text-brand-200">{i + 1}</span>
                <h3 className="mt-3 font-serif text-2xl font-normal">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <PageCta
        title={
          <>
            Get a clear <em className="text-brand-300">estimate.</em>
          </>
        }
        text="Tell us about the work. We reply within 24 hours and the first consultation is free."
      />
    </>
  );
}
