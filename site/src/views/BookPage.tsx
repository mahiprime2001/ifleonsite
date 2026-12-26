"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarClock, Check } from "lucide-react";
import { Field, Honeypot, TextArea } from "../components/Field";
import { IntroFacts, PageIntro } from "../components/PageIntro";
import { bookCall, callTimes, takePlanNote, type CallDay } from "@/lib/api";
import { focusCard } from "@/lib/focusCard";
import { Link } from "@/lib/router";

const EMPTY = { name: "", email: "", phone: "", note: "" };

/*
 * Book a call: pick a day and a time, leave a name and email, done. Nothing is promised until the owner
 * confirms on Telegram; the visitor then gets an email (dashboard/src/lib/bookings.ts).
 */
export default function BookPage() {
  /* null = still loading; [] = nothing open (or they couldn't be loaded). */
  const [days, setDays] = useState<CallDay[] | null>(null);
  const [day, setDay] = useState(0);
  const [at, setAt] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState<{ when: string; email: string } | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // From the project planner: its summary is already in the note.
    void callTimes().then((open) => {
      setDays(open);
      const note = takePlanNote();
      if (note) setForm((f) => (f.note ? f : { ...f, note }));
    });
  }, []);

  useEffect(() => {
    if (booked) focusCard(doneRef.current);
  }, [booked]);

  const current = days?.[Math.min(day, days.length - 1)];
  const slot = days?.flatMap((d) => d.slots.map((s) => ({ ...s, day: d.day }))).find((s) => s.at === at);

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!slot || busy) return;
    setBusy(true);
    setError(null);
    const result = await bookCall({ at: slot.at, ...form, website });
    if (result.ok) {
      setBooked({ when: `${slot.day}, ${slot.time}`, email: form.email });
    } else {
      setError(result.error);
      // Someone else may have taken it: show what's open now, and let go of a time that's gone.
      if (result.taken) {
        const open = await callTimes();
        setDays(open);
        if (open.length && !open.some((d) => d.slots.some((s) => s.at === slot.at))) setAt(null);
      }
    }
    setBusy(false);
  }

  return (
    <>
      <PageIntro
        eyebrow="Book a call"
        title={
          <>
            Pick a time, <em className="text-brand-700">we&apos;ll talk.</em>
          </>
        }
        intro="A free 30-minute call with an engineer about what you want to build or fix. No sales pitch, no commitment."
        aside={
          <IntroFacts
            items={[
              { label: "Length", value: "30 min" },
              { label: "Cost", value: "Free" },
              { label: "Times shown in", value: "India time" },
            ]}
          />
        }
      />

      <section data-own-cta className="pb-24 md:pb-36">
        <div className="shell">
          {booked ? (
            <div data-card className="surface mx-auto max-w-2xl scroll-mt-28 rounded-[1.75rem] p-8 text-center shadow-lift md:p-14">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-700 text-white">
                <Check className="h-7 w-7" aria-hidden />
              </span>
              <h2 ref={doneRef} tabIndex={-1} className="mt-6 font-serif text-3xl font-normal outline-none md:text-4xl">
                We have your request.
              </h2>
              <p className="mt-4 text-lg text-ink-2">
                You asked for <strong className="font-semibold text-ink">{booked.when}</strong> (India time). We&apos;ll check it and
                email <span className="break-words font-medium text-ink">{booked.email}</span> to confirm.
              </p>
              <Link to="/portfolio" className="link-arrow mt-8">
                See our work while you wait
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
              <fieldset className="surface min-w-0 rounded-[1.75rem] p-6 md:p-9">
                <legend className="float-left w-full font-serif text-2xl">1. When suits you?</legend>
                <div className="clear-both pt-6">
                  {!days ? (
                    <div aria-busy="true" aria-label="Loading the call times" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {Array.from({ length: 12 }, (_, i) => (
                        <span key={i} className="h-11 animate-pulse rounded-xl bg-paper-2 motion-reduce:animate-none" />
                      ))}
                    </div>
                  ) : !current ? (
                    <div className="rounded-2xl bg-paper-2 p-5 text-ink-2">
                      <p>We can&apos;t show any open times right now.</p>
                      <Link to="/#contact" className="link-arrow mt-3">
                        Send us a message instead
                        <ArrowUpRight className="h-4 w-4" aria-hidden />
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-2" role="group" aria-label="Day">
                        {days.map((d, i) => (
                          <button
                            key={d.day}
                            type="button"
                            aria-pressed={d === current}
                            onClick={() => setDay(i)}
                            className={`rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                              d === current ? "border-brand-700 bg-brand-700 text-white" : "border-line-strong bg-white text-ink-2 hover:border-ink/30 hover:text-ink"
                            }`}
                          >
                            {d.day}
                          </button>
                        ))}
                      </div>
                      <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label={`Times on ${current.day}, India time`}>
                        {current.slots.map((s) => (
                          <button
                            key={s.at}
                            type="button"
                            aria-pressed={s.at === at}
                            onClick={() => {
                              setAt(s.at);
                              setError(null);
                            }}
                            className={`min-h-11 rounded-xl border px-2 text-sm tabular-nums transition ${
                              s.at === at ? "border-brand-700 bg-brand-50 font-semibold text-brand-800 ring-1 ring-brand-700" : "border-line bg-paper text-ink hover:border-brand-700 hover:text-brand-700"
                            }`}
                          >
                            {s.time}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </fieldset>

              <fieldset className="surface relative min-w-0 rounded-[1.75rem] p-6 md:p-9">
                <legend className="float-left w-full font-serif text-2xl">2. Who are we calling?</legend>
                <div className="clear-both pt-6">
                  <Honeypot value={website} onChange={setWebsite} />
                  <div className="grid gap-x-6 sm:grid-cols-2">
                    <Field label="Your name" name="name" placeholder="Full name" value={form.name} onChange={set} required maxLength={200} autoComplete="name" />
                    <Field label="Email" name="email" type="email" placeholder="you@company.com" value={form.email} onChange={set} required maxLength={320} autoComplete="email" />
                  </div>
                  <Field label="Phone (optional)" name="phone" type="tel" placeholder="+91" value={form.phone} onChange={set} maxLength={40} autoComplete="tel" />
                  <TextArea
                    label="What is it about? (optional)"
                    name="note"
                    rows={form.note.length > 80 ? 8 : 3}
                    maxLength={3000}
                    placeholder="A line or two helps us prepare."
                    value={form.note}
                    onChange={set}
                  />

                  <p aria-live="polite" className="flex items-center gap-2.5 rounded-xl bg-paper-2 px-4 py-3 text-sm text-ink-2">
                    <CalendarClock className="h-4 w-4 shrink-0 text-brand-700" aria-hidden />
                    {slot ? (
                      <span>
                        <strong className="font-semibold text-ink">
                          {slot.day}, {slot.time}
                        </strong>{" "}
                        India time
                      </span>
                    ) : (
                      "Pick a time first."
                    )}
                  </p>
                  {error && (
                    <p role="alert" className="mt-4 text-sm text-red-700">
                      {error}
                    </p>
                  )}
                  <button type="submit" disabled={!slot || busy} className="btn-primary mt-5 w-full !py-4 text-[0.95rem] disabled:cursor-not-allowed disabled:opacity-50">
                    {busy ? "Sending…" : "Ask for this time"}
                  </button>
                  <p className="mt-3 text-center text-sm text-ink-3">
                    We confirm by email. With a phone number we call you; without one we send a meeting link.
                  </p>
                </div>
              </fieldset>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
