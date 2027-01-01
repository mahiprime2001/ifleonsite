"use client";

import { useEffect, useState } from "react";
import { Check, Clock, Plus, Wifi, WifiOff } from "lucide-react";
import { SAMPLE_ITEMS } from "@/data/shops";

const SEND_MS = 1100;
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

type Bill = { no: number; total: number; sent: boolean };

/* A pretend shop counter: add items, make the bill, and switch the internet off to see bills wait and then go out. */
export function ShopCounter() {
  const [online, setOnline] = useState(true);
  const [cart, setCart] = useState<number[]>(SAMPLE_ITEMS.map((_, i) => (i === 0 ? 1 : 0)));
  const [bills, setBills] = useState<Bill[]>([]);

  const total = cart.reduce((sum, qty, i) => sum + qty * SAMPLE_ITEMS[i].price, 0);
  const waiting = bills.filter((b) => !b.sent).length;

  // With a connection, whatever is waiting goes to the office after a moment.
  useEffect(() => {
    if (!online || waiting === 0) return;
    const timer = setTimeout(() => setBills((all) => all.map((b) => ({ ...b, sent: true }))), SEND_MS);
    return () => clearTimeout(timer);
  }, [online, waiting]);

  const makeBill = () => {
    setBills((all) => [{ no: (all[0]?.no ?? 0) + 1, total, sent: false }, ...all].slice(0, 4));
    setCart(SAMPLE_ITEMS.map(() => 0));
  };

  const status = !online
    ? waiting > 0
      ? `No internet. ${waiting} ${waiting === 1 ? "bill is" : "bills are"} safe on this computer.`
      : "No internet. You can still make a bill."
    : waiting > 0
      ? "Sending to the office…"
      : bills.length > 0
        ? "The office has every bill."
        : "Connected.";

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-soft">
      <div className={`flex items-center justify-between gap-4 px-6 py-4 transition-colors duration-300 sm:px-8 ${online ? "bg-brand-900 text-paper" : "bg-amber-100 text-ink"}`}>
        <p role="status" className="flex items-center gap-3 text-sm font-medium">
          {online ? <Wifi className="h-4 w-4 shrink-0" aria-hidden /> : <WifiOff className="h-4 w-4 shrink-0" aria-hidden />}
          {status}
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={online}
          aria-label="Internet"
          onClick={() => setOnline((v) => !v)}
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${online ? "bg-brand-500" : "bg-ink-3"}`}
        >
          <span aria-hidden className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition-transform duration-300 ${online ? "translate-x-6" : ""}`} />
        </button>
      </div>

      <div className="grid sm:grid-cols-2">
        <div className="flex flex-col p-6 sm:p-8">
          <h3 className="font-serif text-2xl font-normal">The counter</h3>
          <ul className="mt-5 space-y-2.5">
            {SAMPLE_ITEMS.map((item, i) => (
              <li key={item.name}>
                <button
                  type="button"
                  onClick={() => setCart((c) => c.map((q, j) => (j === i ? Math.min(q + 1, 9) : q)))}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-line-strong px-4 py-3 text-left transition-colors hover:border-brand-600 active:translate-y-px"
                >
                  <span>
                    <span className="block font-medium">{item.name}</span>
                    <span className="text-sm text-ink-3">{rupees(item.price)}</span>
                  </span>
                  <span className="flex items-center gap-2 text-brand-700">
                    {cart[i] > 0 && <span className="tabular-nums">× {cart[i]}</span>}
                    <Plus className="h-4 w-4" aria-hidden />
                    <span className="sr-only">Add</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={makeBill}
            disabled={total === 0}
            className="btn-primary mt-6 w-full justify-center disabled:cursor-not-allowed disabled:opacity-40"
          >
            {total === 0 ? "Add an item first" : `Make the bill, ${rupees(total)}`}
          </button>
        </div>

        <div className="border-t border-line bg-paper-2 p-6 sm:border-l sm:border-t-0 sm:p-8">
          <h3 className="font-serif text-2xl font-normal">Today&apos;s bills</h3>
          {bills.length === 0 ? (
            <p className="mt-5 leading-relaxed text-ink-2">Make a bill, then switch the internet off and make another.</p>
          ) : (
            <ul className="mt-5 border-t border-line">
              {bills.map((bill) => (
                <li key={bill.no} className="flex items-center justify-between gap-4 border-b border-line py-3.5">
                  <span>
                    <span className="block font-medium">Bill {bill.no}</span>
                    <span className={`flex items-center gap-1.5 text-sm ${bill.sent ? "text-brand-700" : "text-ink-2"}`}>
                      {bill.sent ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Clock className="h-3.5 w-3.5" aria-hidden />}
                      {bill.sent ? "At the office" : "Waiting here"}
                    </span>
                  </span>
                  <span className="font-serif text-xl tabular-nums">{rupees(bill.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
