"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarClock, Check, Pencil } from "lucide-react";
import { Field, Honeypot, TextArea } from "../components/Field";
import { PageIntro } from "../components/PageIntro";
import { FIRST_STEP, PLAN_QUESTIONS, planText, type PlanAnswers } from "@/data/planner";
import { keepPlanNote, sendContact } from "@/lib/api";
import { focusCard } from "@/lib/focusCard";
import { useNavigate } from "@/lib/router";

const EMPTY = { name: "", email: "", phone: "", note: "" };

/*
 * The project planner: five quick questions, one at a time, then a summary to send (it arrives as a
 * normal website message) or to take along to Book a call. The questions are in data/planner.ts.
 */
export default function PlannerPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<PlanAnswers>({});
  /* Changing one answer from the summary goes straight back to it. */
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const navigate = useNavigate();

  const total = PLAN_QUESTIONS.length;
  const question = PLAN_QUESTIONS[step];
  const picked = question ? (answers[question.id] ?? []) : [];

  // Each new question takes the focus, so keyboards and screen readers follow (not on arrival).
  useEffect(() => {
    if (moved.current) focusCard(headingRef.current);
  }, [step, sent]);

  function go(to: number) {
    moved.current = true;
    setStep(to);
  }

  function next() {
    go(editing ? total : step + 1);
    setEditing(false);
  }

  function pick(label: string) {
    if (question.many) {
      setAnswers((a) => ({ ...a, [question.id]: picked.includes(label) ? picked.filter((p) => p !== label) : [...picked, label] }));
    } else {
      setAnswers((a) => ({ ...a, [question.id]: [label] }));
      next();
    }
  }

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = await sendContact({
      name: form.name,
      email: form.email,
      phone: form.phone,
      service: `Project plan: ${(answers.need ?? []).join(", ")}`.slice(0, 200),
      message: planText(answers, form.note),
      website,
    });
    setBusy(false);
    if (result.ok) {
      moved.current = true;
      setSent(true);
    } else setError(result.error);
  }

  function bookInstead() {
    keepPlanNote(planText(answers, form.note));
    navigate("/book");
  }

  return (
    <>
      <PageIntro
        eyebrow="Project planner"
        title={
          <>
            Five taps to a <em className="text-brand-700">clear plan.</em>
          </>
        }
        intro="Answer a few quick questions and get a short summary of your project. Send it to us, or bring it to a free call."
      />

      <section data-own-cta className="pb-24 md:pb-36">
        <div className="shell">
          <div data-card className="surface mx-auto max-w-4xl scroll-mt-28 rounded-[1.75rem] p-6 shadow-lift md:p-12">
            {sent ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-700 text-white">
                  <Check className="h-7 w-7" aria-hidden />
                </span>
                <h2 ref={headingRef} tabIndex={-1} className="mt-6 font-serif text-3xl font-normal outline-none md:text-4xl">
                  Your plan is with us.
                </h2>
                <p className="mx-auto mt-4 max-w-md text-lg text-ink-2">Thank you. An engineer will read it and reply within 24 hours.</p>
                <button type="button" onClick={bookInstead} className="btn-secondary mt-8">
                  <CalendarClock className="h-4 w-4" aria-hidden />
                  Book a call too
                </button>
              </div>
            ) : question ? (
              <>
                <div className="flex items-center gap-4">
                  <div aria-hidden className="flex flex-1 gap-1.5">
                    {PLAN_QUESTIONS.map((q, i) => (
                      <span key={q.id} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= step ? "bg-brand-700" : "bg-paper-3"}`} />
                    ))}
                  </div>
                  <p className="font-mono text-xs text-ink-3">
                    <span className="sr-only">Question </span>
                    {step + 1} of {total}
                  </p>
                </div>
                <h2 ref={headingRef} tabIndex={-1} id="plan-question" className="mt-8 font-serif text-3xl font-normal outline-none md:text-4xl">
                  {question.title}
                </h2>
                {question.many && <p className="mt-2 text-ink-3">Pick as many as you like.</p>}
                <div role="group" aria-labelledby="plan-question" className="mt-7 grid gap-3 sm:grid-cols-2">
                  {question.options.map((o) => {
                    const on = picked.includes(o.label);
                    return (
                      <button
                        key={o.label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => pick(o.label)}
                        className={`flex min-h-16 items-center justify-between gap-4 rounded-2xl border px-5 py-3.5 text-left transition active:translate-y-px ${
                          on ? "border-brand-700 bg-brand-50 ring-1 ring-brand-700" : "border-line-strong bg-white hover:border-brand-600"
                        }`}
                      >
                        <span>
                          <span className="block font-medium text-ink">{o.label}</span>
                          {o.hint && <span className="mt-0.5 block text-sm text-ink-3">{o.hint}</span>}
                        </span>
                        {on && <Check className="h-5 w-5 shrink-0 text-brand-700" aria-hidden />}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-8 flex min-h-12 items-center justify-between">
                  {step > 0 && !editing ? (
                    <button type="button" onClick={() => go(step - 1)} className="inline-flex items-center gap-2 py-2 text-sm font-medium text-ink-2 hover:text-ink">
                      <ArrowLeft className="h-4 w-4" aria-hidden />
                      Back
                    </button>
                  ) : (
                    <span />
                  )}
                  {(question.many || picked.length > 0) && (
                    <button type="button" onClick={next} disabled={!picked.length} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">
                      Continue
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <form onSubmit={submit} className="relative">
                <h2 ref={headingRef} tabIndex={-1} className="font-serif text-3xl font-normal outline-none md:text-4xl">
                  Here is your plan.
                </h2>
                <dl className="mt-7 divide-y divide-line border-y border-line">
                  {PLAN_QUESTIONS.map((q, i) => (
                    <div key={q.id} className="flex items-center gap-4 py-3.5">
                      <dt className="w-20 shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-3">{q.label}</dt>
                      <dd className="flex flex-1 items-center justify-between gap-3 font-medium text-ink">
                        {(answers[q.id] ?? []).join(", ")}
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(true);
                            go(i);
                          }}
                          aria-label={`Change: ${q.label}`}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-3 transition hover:bg-paper-2 hover:text-ink"
                        >
                          <Pencil className="h-4 w-4" aria-hidden />
                        </button>
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-6 rounded-2xl bg-brand-50 px-5 py-4 text-ink-2">
                  <strong className="font-semibold text-brand-800">A good first step: </strong>
                  {FIRST_STEP[answers.stage?.[0] ?? ""]}
                </p>

                <h3 className="mt-10 font-serif text-2xl font-normal">Where should we reply?</h3>
                <div className="mt-5">
                  <Honeypot value={website} onChange={setWebsite} />
                  <div className="grid gap-x-6 sm:grid-cols-2">
                    <Field label="Your name" name="name" placeholder="Full name" value={form.name} onChange={set} required maxLength={200} autoComplete="name" />
                    <Field label="Email" name="email" type="email" placeholder="you@company.com" value={form.email} onChange={set} required maxLength={320} autoComplete="email" />
                  </div>
                  <Field label="Phone (optional)" name="phone" type="tel" placeholder="+91" value={form.phone} onChange={set} maxLength={40} autoComplete="tel" />
                  <TextArea label="Anything to add? (optional)" name="note" rows={3} maxLength={2000} value={form.note} onChange={set} placeholder="Links, deadlines, what worries you most." />
                </div>
                {error && (
                  <p role="alert" className="mb-4 text-sm text-red-700">
                    {error}
                  </p>
                )}
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button type="submit" disabled={busy} className="btn-primary flex-1 !py-4 text-[0.95rem] disabled:cursor-wait disabled:opacity-70">
                    {busy ? "Sending…" : "Send my plan"}
                    {!busy && <ArrowUpRight className="h-4 w-4" aria-hidden />}
                  </button>
                  <button type="button" onClick={bookInstead} className="btn-secondary flex-1 !py-4 text-[0.95rem]">
                    <CalendarClock className="h-4 w-4" aria-hidden />
                    Book a call with it
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
