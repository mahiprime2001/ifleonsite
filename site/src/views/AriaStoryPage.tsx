"use client";

import { ArrowUpRight } from "lucide-react";
import { IntroFacts, PageCta, PageIntro } from "../components/PageIntro";
import { SectionHeading } from "../components/home/SectionHeading";
import { FIXES, RULES, TIMELINE, VISIT } from "../data/ariaStory";
import { Link } from "@/lib/router";

/* The story of Aria, our own assistant: why, what happens in a visit, her limits, what we had to fix, and where she is today. */
export default function AriaStoryPage() {
  return (
    <>
      <PageIntro
        eyebrow="Case study · Our own project"
        title={
          <>
            We gave our website a <em className="text-brand-700">front desk.</em>
          </>
        }
        intro="Aria greets visitors on ifleon.com, answers their questions by chat or voice, and arranges calls with our team. We built her for ourselves first, and you can try her before you believe a word of this."
        aside={
          <div className="space-y-6">
            <IntroFacts
              items={[
                { value: "IFLEON", label: "Built for" },
                { value: "Dec 2026", label: "Live since" },
                { value: "3", label: "Languages" },
              ]}
            />
            <Link to="/chat" className="btn-primary">
              Talk to Aria
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        }
      />

      <section className="border-y border-line bg-paper-2 py-20 md:py-28">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <SectionHeading
            eyebrow="The problem"
            title={
              <>
                A form doesn&apos;t <em className="text-brand-700">answer.</em>
              </>
            }
          />
          <div className="space-y-5 text-lg leading-relaxed text-ink-2 lg:pt-10">
            <p>
              We&apos;re a small team. When someone visits our website in the evening with a question, there may be nobody free to reply. A
              contact form only tells them to wait.
            </p>
            <p>
              Many people around us are also more comfortable in Telugu or Hindi, or in a mix with English. Our website is written in
              English only.
            </p>
            <p className="font-serif text-2xl leading-snug text-ink">
              We wanted someone at the door who answers straight away, in the visitor&apos;s own language, and knows when to call us.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="A visit, step by step"
            title={
              <>
                From hello to a <em className="text-brand-700">confirmed call.</em>
              </>
            }
          />
          <ol className="mt-14 border-t border-line">
            {VISIT.map((step, i) => (
              <li key={step.title} className="grid gap-x-10 gap-y-2 border-b border-line py-7 md:grid-cols-[3rem_1fr_1.5fr] md:items-baseline">
                <span aria-hidden className="font-serif text-3xl text-brand-600">
                  {i + 1}
                </span>
                <h3 className="font-serif text-2xl font-normal">{step.title}</h3>
                <p className="leading-relaxed text-ink-2">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-brand-900 py-20 text-paper md:py-28">
        <div className="shell">
          <h2 className="max-w-3xl font-serif text-4xl font-normal leading-[1.04] tracking-tightest text-paper md:text-6xl">
            What she&apos;s told <em className="text-brand-300">not</em> to do
          </h2>
          <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {RULES.map((rule) => (
              <li key={rule.title} className="border-t border-brand-300/50 pt-5">
                <h3 className="font-serif text-2xl font-normal leading-snug text-paper">{rule.title}</h3>
                <p className="mt-3 leading-relaxed text-brand-100/85">{rule.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="What we had to fix"
            title={
              <>
                She wasn&apos;t good on <em className="text-brand-700">day one.</em>
              </>
            }
            intro="We tested her ourselves, by typing and by talking, and fixed what got in the way."
          />
          <dl className="mt-14 grid gap-10 md:grid-cols-3">
            {FIXES.map((item) => (
              <div key={item.problem} className="border-t border-ink pt-5">
                <dt className="font-serif text-2xl leading-snug">{item.problem}</dt>
                <dd className="mt-3 leading-relaxed text-ink-2">{item.fix}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line bg-paper-2 py-20 md:py-28">
        <div className="shell grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-serif text-4xl font-normal leading-[1.04] tracking-tightest md:text-5xl">How she grew</h2>
            <ol className="mt-10 border-t border-line">
              {TIMELINE.map((entry) => (
                <li key={entry.date} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                  <span className="font-medium text-brand-700">{entry.date}</span>
                  <span className="leading-relaxed text-ink-2">{entry.text}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="font-serif text-4xl font-normal leading-[1.04] tracking-tightest md:text-5xl">Where she is today</h2>
            <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink-2">
              <p>
                Aria is live on every page of this website. She&apos;s also new, so we won&apos;t show you impressive percentages. We&apos;ll add
                numbers here when there are enough conversations to count honestly.
              </p>
              <p>
                She can still get things wrong. That&apos;s why a person confirms every call and every price, and why we can read each conversation
                afterwards.
              </p>
              <p>
                An assistant for your business would follow the same plan: your facts, your rules, one small job first, and your team in charge.
              </p>
            </div>
            <Link to="/ai-assistants" className="link-arrow mt-8">
              What we can build for you
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <PageCta
        title={
          <>
            Who answers when you&apos;re <em className="text-brand-300">busy?</em>
          </>
        }
        text="Tell us what your customers ask most. On a free 30-minute call, we'll say honestly whether an assistant would help."
      />
    </>
  );
}
