"use client";

import { ArrowUpRight } from "lucide-react";
import { IntroFacts, PageCta, PageIntro } from "../components/PageIntro";
import { SectionHeading } from "../components/home/SectionHeading";
import { APPS, SHOP_DAY, TIMELINE } from "../data/siriStory";
import { Link } from "@/lib/router";

/* The story of Siri Arts Jewellery's shop software: the apps, how they cope with a real shop day, and how they grew. */
export default function SiriStoryPage() {
  return (
    <>
      <PageIntro
        eyebrow="Case study · Siri Arts Jewellery"
        title={
          <>
            Billing that keeps going when the <em className="text-brand-700">internet doesn&apos;t.</em>
          </>
        }
        intro="Siri Arts Jewellery runs its shops on software we build for them: billing at the counter, stock and staff in the office, and the whole day on the owner's phone."
        aside={
          <IntroFacts
            items={[
              { value: "Jewellery shops", label: "Business" },
              { value: "July 2025", label: "Since" },
              { value: "4 apps", label: "Built" },
            ]}
          />
        }
      />

      <section className="border-y border-line bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="What we built"
            title={
              <>
                Four apps, <em className="text-brand-700">one set of records.</em>
              </>
            }
            intro="Each person gets the screen they need. Behind them, the shops, the office and the owner share the same information."
          />
          <dl className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {APPS.map((app) => (
              <div key={app.title} className="border-t border-ink pt-5">
                <dt className="font-serif text-2xl leading-snug">{app.title}</dt>
                <dd className="mt-3 leading-relaxed text-ink-2">{app.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="A real shop day"
            title={
              <>
                Made for the days that <em className="text-brand-700">go wrong.</em>
              </>
            }
            intro="A customer at the counter can't wait for a connection to come back. Much of our work went into moments like these."
          />
          <dl className="mt-14 border-t border-line">
            {SHOP_DAY.map((item) => (
              <div key={item.title} className="grid gap-x-10 gap-y-2 border-b border-line py-7 md:grid-cols-[1fr_1.5fr] md:items-baseline">
                <dt className="font-serif text-2xl font-normal">{item.title}</dt>
                <dd className="leading-relaxed text-ink-2">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line bg-paper-2 py-20 md:py-28">
        <div className="shell grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-serif text-4xl font-normal leading-[1.04] tracking-tightest md:text-5xl">How it grew</h2>
            <ol className="mt-10 border-t border-line">
              {TIMELINE.map((entry) => (
                <li key={entry.date} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <span className="font-medium text-brand-700">{entry.date}</span>
                  <span className="leading-relaxed text-ink-2">{entry.text}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="font-serif text-4xl font-normal leading-[1.04] tracking-tightest md:text-5xl">Still growing</h2>
            <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink-2">
              <p>
                We didn&apos;t deliver this once and leave. We still work on it, and the shop computers update themselves when there&apos;s a new
                version.
              </p>
              <p>
                It didn&apos;t start as four apps either. It began with the office and the counter, and each new part came after the ones before it
                were in place.
              </p>
              <p>We&apos;d suggest the same for your shop: start with the one job that costs you the most time, then add to it.</p>
            </div>
            <Link to="/services#custom-development" className="link-arrow mt-8">
              How we build custom software
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <PageCta
        title={
          <>
            Running a <em className="text-brand-300">shop?</em>
          </>
        }
        text="Tell us how you bill and track stock today. On a free 30-minute call, we'll say honestly whether your own software would help."
      />
    </>
  );
}
