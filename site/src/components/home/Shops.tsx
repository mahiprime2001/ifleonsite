import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/router";

/* Home page: a short invitation for shop owners, under the client work. */
export function Shops() {
  return (
    <section className="pb-24 md:pb-36">
      <div className="shell">
        <Link
          to="/shops"
          className="group grid gap-6 rounded-[2rem] border border-line bg-paper-2 px-7 py-10 transition-colors hover:border-brand-600/40 md:grid-cols-[1.4fr_1fr] md:items-end md:px-14 md:py-14"
        >
          <h2 className="font-serif text-4xl font-normal leading-[1.05] tracking-tightest md:text-5xl">
            Run a shop? Know what it did <em className="text-brand-700">today.</em>
          </h2>
          <span>
            <span className="block leading-relaxed text-ink-2">
              Billing that works without internet, stock, attendance, and all of it on your phone. Siri Arts Jewellery runs its shops on ours.
            </span>
            <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-brand-700">
              See what we build for shops
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}
