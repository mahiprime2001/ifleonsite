"use client";

import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "@/lib/router";
import type { Price } from "../data/pages";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
/* "₹15,000 + ₹1,500 a month" */
const cost = ({ amount, monthly }: { amount: number; monthly: number }) =>
  monthly ? (amount ? `${inr(amount)} + ${inr(monthly)} a month` : `${inr(monthly)} a month`) : inr(amount);

/* Starting prices: pick the job, tick the extras, and the total follows. */
export function PriceBuilder({ prices }: { prices: Price[] }) {
  const [picked, setPicked] = useState(0);
  const [ticked, setTicked] = useState<Record<string, boolean>>({});
  const at = Math.min(picked, prices.length - 1);
  const price = prices[at];
  const id = (k: number) => `${at}-${k}`;
  const extras = price.addOns.filter((_, k) => ticked[id(k)]);
  const total = {
    amount: price.amount + extras.reduce((sum, a) => sum + a.amount, 0),
    monthly: price.monthly + extras.reduce((sum, a) => sum + a.monthly, 0),
  };

  return (
    <div>
      <div role="group" aria-label="What do you need?" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {prices.map((p, i) => (
          <button
            key={p.title}
            type="button"
            aria-pressed={i === at}
            onClick={() => setPicked(i)}
            className={`rounded-2xl border p-4 text-left transition-colors active:translate-y-px sm:p-5 ${
              i === at ? "border-brand-900 bg-brand-900 text-paper" : "border-line-strong bg-white hover:border-brand-600"
            }`}
          >
            <span className="block font-serif text-xl leading-tight sm:text-2xl">{p.title}</span>
            <span className={`mt-2 block text-sm ${i === at ? "text-brand-200" : "text-ink-3"}`}>from {cost(p)}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-[1.75rem] border border-line bg-white">
        <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
          <div className="p-6 sm:p-10">
            <h3 className="font-serif text-3xl font-normal">{price.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-2">{price.description}</p>
            <ul className="mt-6 space-y-2.5">
              {price.includes.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {price.addOns.length > 0 && (
            <fieldset className="min-w-0 border-t border-line p-6 sm:p-10 lg:border-l lg:border-t-0">
              <legend className="float-left mb-4 w-full font-serif text-2xl">Add what you need</legend>
              <div className="clear-both border-t border-line">
                {price.addOns.map((addOn, k) => (
                  <label key={addOn.name} className="flex cursor-pointer items-center gap-4 border-b border-line py-4 transition-colors hover:text-brand-700">
                    <input
                      type="checkbox"
                      checked={!!ticked[id(k)]}
                      onChange={(e) => setTicked((t) => ({ ...t, [id(k)]: e.target.checked }))}
                      className="h-5 w-5 shrink-0 accent-brand-700"
                    />
                    <span className="min-w-0 flex-1">{addOn.name}</span>
                    <span className="max-w-[45%] shrink-0 text-right text-sm tabular-nums text-ink-2">+ {cost(addOn)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <div className="flex flex-col gap-5 border-t border-line bg-paper-2 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            <p role="status" className="font-serif text-3xl leading-tight tabular-nums md:text-4xl">
              <span className="text-xl text-ink-2">Starts from </span>
              {cost(total)}
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-2">
              Most prices are negotiable, so tell us your budget. Domain names, hosting and equipment are paid separately.
            </p>
          </div>
          <Link to="/book" className="btn-primary shrink-0 self-start sm:self-auto">
            Talk it through, free
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
