"use client";

import { ArrowUpRight } from "lucide-react";
import { KINDS } from "@/data/assistants";
import { Link } from "@/lib/router";
import { Marshmallow } from "../Marshmallow";

/* Home page: what an assistant from us does, with Aria herself as the example to try. */
export function Assistants() {
  return (
    <section className="pb-24 md:pb-36">
      <div className="shell">
        <div className="grid overflow-hidden rounded-[2rem] bg-brand-900 text-paper lg:grid-cols-[1.15fr_0.85fr]">
          <div className="px-7 py-12 sm:px-10 md:px-16 md:py-20">
            <h2 className="max-w-xl font-serif text-4xl font-normal leading-[1.05] text-paper md:text-6xl">
              Aria answers for us. Yours could answer for <em className="text-brand-300">you.</em>
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-brand-100/85">
              She&apos;s the assistant on this site, and we built her. Ask her something, by typing or by voice, in English, Telugu or
              Hindi.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3 text-sm font-semibold text-brand-950 transition hover:bg-white active:translate-y-px"
              >
                Talk to Aria
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link to="/ai-assistants" className="text-sm font-semibold text-paper underline decoration-brand-300 underline-offset-4 hover:decoration-paper">
                See what we can build for you
              </Link>
            </div>
          </div>
          <div className="flex flex-col justify-end border-t border-white/10 lg:border-l lg:border-t-0">
            <div className="hidden flex-1 items-end justify-center pt-10 lg:flex">
              <Marshmallow mood="wave" size={208} />
            </div>
            <ul className="divide-y divide-white/10 border-white/10 lg:border-t">
              {KINDS.map((kind) => (
                <li key={kind.title} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-7 py-5 sm:px-10">
                  <span className="font-serif text-xl">{kind.title}</span>
                  <span className="text-sm text-brand-200">{kind.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
