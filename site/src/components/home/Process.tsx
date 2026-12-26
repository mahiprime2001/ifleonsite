"use client";

import { useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Check } from "lucide-react";
import { useDownwardTrack } from "@/lib/useDownwardTrack";
import { EASE } from "./SectionHeading";

const STEPS = [
  {
    title: "Discovery",
    detail: "Consultation",
    text: "We start with your goals, constraints and the systems you already run, in a working session rather than a sales call.",
    outcome: "A clear problem statement and the options worth considering.",
  },
  {
    title: "Plan",
    detail: "Analysis & planning",
    text: "A written approach: the technology, the timeline, the risks and what it costs. You know what you are buying before we start.",
    outcome: "A written proposal with scope, timeline and price.",
  },
  {
    title: "Build",
    detail: "Design & implementation",
    text: "Engineering in short, visible increments, with AI, DevOps, cloud and security practices built in from the first commit.",
    outcome: "Regular demos of working software, not status reports.",
  },
  {
    title: "Ship",
    detail: "Testing & deployment",
    text: "Tested, automated releases with rollback paths, so going live is a non-event instead of a weekend.",
    outcome: "A release pipeline with tests and a way back.",
  },
  {
    title: "Run",
    detail: "Support & optimisation",
    text: "After launch we stay on: monitoring, fixes, improvements and honest advice as you grow.",
    outcome: "Monitoring, fixes and a direct line to the engineers.",
  },
];

/*
 * Track geometry, in vw: the intro column, then the cards; the track slides 128vw left over the
 * section's scroll. The "active" card is the one whose centre is nearest a reading line at 62vw.
 */
const TRACK = { lead: 6 + 30 + 3, card: 34, gap: 3, travel: 128, readingLine: 62 };
const centreAt = (i: number, p: number) => TRACK.lead + i * (TRACK.card + TRACK.gap) + TRACK.card / 2 - TRACK.travel * p;

/*
 * Desktop: the section pins and the steps travel sideways as you scroll (a horizontal track driven
 * by vertical scroll). The card passing the reading line lifts and its sketch turns dark; a labelled
 * step tracker underneath fills as you go. It plays only on the way down; going up, the section is one
 * ordinary screen to scroll past (lib/useDownwardTrack). Small screens get a row of cards to swipe, with the same sketches.
 */
export function Process() {
  const ref = useRef<HTMLElement | null>(null);
  const { progress: scrollProgress, collapsed } = useDownwardTrack(ref);
  const x = useTransform(scrollProgress, [0, 1], ["0vw", `-${TRACK.travel}vw`]);
  const progress = useSpring(scrollProgress, { stiffness: 120, damping: 30 });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollProgress, "change", (p) => {
    let best = 0;
    for (let i = 1; i < STEPS.length; i++) {
      if (Math.abs(centreAt(i, p) - TRACK.readingLine) < Math.abs(centreAt(best, p) - TRACK.readingLine)) best = i;
    }
    setActive(best);
  });

  return (
    <section ref={ref} aria-labelledby="process-title" className={`relative bg-paper-2/70 ${collapsed ? "lg:h-screen" : "lg:h-[330vh]"}`}>
      {/* Desktop: pinned horizontal track */}
      <div className="hidden h-screen overflow-hidden lg:sticky lg:top-0 lg:flex lg:items-center">
        <motion.div style={{ x }} className="flex items-stretch gap-[3vw] pl-[6vw]">
          <div className="flex w-[30vw] shrink-0 flex-col justify-center">
            <p className="eyebrow">How we work</p>
            <h2 id="process-title" className="mt-5 font-serif text-6xl font-normal leading-[1.02] tracking-tightest">
              Five steps. <em className="text-brand-700">No</em> surprises.
            </h2>
            <p className="mt-6 max-w-sm text-lg leading-relaxed text-ink-2">
              The same path for a weekend fix or a year-long platform. Keep scrolling.
            </p>
          </div>
          {STEPS.map((step, i) => {
            const on = i === active;
            return (
              <motion.article
                key={step.title}
                animate={{ y: on ? -10 : 0, scale: on ? 1 : 0.97 }}
                transition={{ duration: 0.5, ease: EASE }}
                className={`flex h-[64vh] max-h-[40rem] min-h-[31rem] w-[34vw] shrink-0 flex-col rounded-[1.75rem] border bg-white p-7 transition-[border-color,box-shadow] duration-500 xl:p-8 ${
                  on ? "border-brand-600/50 shadow-[0_40px_80px_-40px_rgba(15,58,40,0.45)]" : "border-line shadow-soft"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`grid h-9 min-w-9 place-items-center rounded-full px-2 font-mono text-xs transition-colors duration-500 ${
                      on ? "bg-brand-700 text-white" : "bg-paper-2 text-ink-3"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ink-3">{step.detail}</span>
                </div>
                <div className="mt-5 min-h-0 flex-1">
                  <Sketch index={i} dark={on} />
                </div>
                <div className="mt-6">
                  <h3 className="font-serif text-4xl font-normal tracking-tightest xl:text-5xl">{step.title}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-ink-2 xl:text-lg">{step.text}</p>
                  <p className="mt-5 flex gap-3 border-t border-line pt-4 text-sm leading-relaxed text-ink-2">
                    <span className="shrink-0 font-mono text-[0.68rem] uppercase leading-6 tracking-[0.18em] text-brand-700">You get</span>
                    {step.outcome}
                  </p>
                </div>
              </motion.article>
            );
          })}
          <div className="w-[8vw] shrink-0" />
        </motion.div>

        {/* Step tracker: the rule fills with scroll; each label lights up once its card is reached. */}
        <div className="absolute inset-x-[6vw] bottom-8">
          <div className="relative h-px bg-line">
            <motion.div style={{ scaleX: progress }} className="absolute inset-0 origin-left bg-brand-600" />
          </div>
          <ol className="mt-3 flex justify-between">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className={`flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.16em] transition-colors duration-500 ${
                  i <= active ? "text-brand-700" : "text-ink-4"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${i <= active ? "bg-brand-600" : "bg-line-strong"}`} />
                {step.title}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Mobile and tablet: a row of cards to swipe */}
      <div className="py-20 lg:hidden">
        <div className="shell">
          <p className="eyebrow">How we work</p>
          <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.04] tracking-tightest">
            Five steps. <em className="text-brand-700">No</em> surprises.
          </h2>
        </div>
        <SwipeSteps />
      </div>
    </section>
  );
}

/* The next card peeks in from the side, and the dots show how many there are (and jump to one). */
function SwipeSteps() {
  const row = useRef<HTMLOListElement | null>(null);
  const [at, setAt] = useState(0);

  function onScroll() {
    const el = row.current;
    if (!el) return;
    const room = el.scrollWidth - el.clientWidth;
    setAt(room > 0 ? Math.round((el.scrollLeft / room) * (STEPS.length - 1)) : 0);
  }
  function go(i: number) {
    const el = row.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((el.scrollWidth - el.clientWidth) * i) / (STEPS.length - 1), behavior: calm ? "auto" : "smooth" });
  }

  return (
    <>
      <ol
        ref={row}
        onScroll={onScroll}
        tabIndex={0}
        aria-label="The five steps"
        className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex w-[82vw] max-w-sm shrink-0 snap-start flex-col rounded-[1.5rem] border border-line bg-white p-5 shadow-soft">
            <p className="font-mono text-xs text-ink-3">
              {String(i + 1).padStart(2, "0")} · {step.detail}
            </p>
            <div className="mt-4 h-44">
              <Sketch index={i} dark={i === at} />
            </div>
            <h3 className="mt-5 font-serif text-3xl font-normal">{step.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-2">{step.text}</p>
            <p className="mt-auto pt-4 text-sm text-ink-3">
              <span className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-brand-700">You get · </span>
              {step.outcome}
            </p>
          </li>
        ))}
      </ol>
      <div className="mt-2 flex justify-center">
        {STEPS.map((step, i) => (
          <button key={step.title} type="button" onClick={() => go(i)} aria-label={`Step ${i + 1}: ${step.title}`} aria-current={i === at ? "step" : undefined} className="grid h-11 w-9 place-items-center">
            <span className={`h-2 rounded-full transition-all duration-300 ${i === at ? "w-6 bg-brand-700" : "w-2 bg-line-strong"}`} />
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- The step sketches: small, quietly animated pictures of each step (illustrative) ---------- */

type Tone = { panel: string; ink: string; soft: string; line: string; accent: string; chip: string };
const tone = (dark: boolean): Tone =>
  dark
    ? { panel: "bg-brand-900 border-brand-800", ink: "text-paper", soft: "text-brand-200/70", line: "bg-white/10", accent: "bg-brand-400", chip: "bg-white/10 text-brand-100" }
    : { panel: "bg-paper-2/70 border-line", ink: "text-ink", soft: "text-ink-3", line: "bg-ink/10", accent: "bg-brand-600", chip: "bg-white text-ink-2" };

type SketchProps = { t: Tone; reduce: boolean; dark: boolean };

function Sketch({ index, dark }: { index: number; dark: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  // Loops run only while the sketch is on screen.
  const inView = useInView(ref, { margin: "80px" });
  const reduce = !!useReducedMotion() || !inView;
  const props: SketchProps = { t: tone(dark), reduce, dark };
  return (
    <div ref={ref} aria-hidden className={`relative h-full overflow-hidden rounded-2xl border p-5 transition-colors duration-700 ${props.t.panel}`}>
      {index === 0 && <Discovery {...props} />}
      {index === 1 && <Plan {...props} />}
      {index === 2 && <Build {...props} />}
      {index === 3 && <Ship {...props} />}
      {index === 4 && <Run {...props} />}
    </div>
  );
}

/* Repeating entrance: each element appears in turn, holds, and the cycle starts again. */
const cycle = (reduce: boolean, delay: number, period = 6) =>
  reduce
    ? { initial: false as const }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: [0, 1, 1, 0], y: [8, 0, 0, 0] },
        transition: { duration: period, times: [0, 0.08, 0.9, 1], delay, repeat: Infinity, repeatDelay: 0.4, ease: "easeOut" as const },
      };

function Discovery({ t, reduce, dark }: SketchProps) {
  return (
    <div className="flex h-full flex-col justify-center gap-3 text-sm">
      <motion.div {...cycle(reduce, 0.2)} className={`max-w-[80%] self-start rounded-2xl rounded-bl-md px-4 py-2.5 ${t.chip}`}>
        What should this solve for you?
      </motion.div>
      <motion.div
        {...cycle(reduce, 1.1)}
        className={`max-w-[80%] self-end rounded-2xl rounded-br-md px-4 py-2.5 text-white ${dark ? "bg-brand-500" : "bg-brand-700"}`}
      >
        Releases take us a full day.
      </motion.div>
      <motion.div {...cycle(reduce, 2)} className={`max-w-[80%] self-start rounded-2xl rounded-bl-md px-4 py-2.5 ${t.chip}`}>
        Let&apos;s map the pipeline you run today.
      </motion.div>
      <motion.div {...cycle(reduce, 2.8)} className={`flex gap-1 self-end rounded-full px-3 py-2 ${t.chip}`}>
        {[0, 1, 2].map((d) => (
          <motion.span
            key={d}
            className={`h-1.5 w-1.5 rounded-full ${t.accent}`}
            animate={reduce ? undefined : { opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity, delay: d * 0.2 }}
          />
        ))}
      </motion.div>
    </div>
  );
}

function Plan({ t, reduce }: SketchProps) {
  const rows = [
    { label: "Scope", from: 0, width: 28 },
    { label: "Design", from: 18, width: 30 },
    { label: "Build", from: 38, width: 42 },
    { label: "Launch", from: 76, width: 16 },
  ];
  return (
    <div className="flex h-full flex-col justify-center">
      <div className={`mb-3 ml-[4.25rem] flex justify-between font-mono text-[0.6rem] uppercase tracking-[0.14em] ${t.soft}`}>
        {["Wk 1", "Wk 3", "Wk 5", "Wk 7"].map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="space-y-3">
        {rows.map((r, i) => (
          <div key={r.label} className="flex items-center gap-3">
            <span className={`w-14 shrink-0 text-xs ${t.soft}`}>{r.label}</span>
            <div className={`relative h-3 flex-1 rounded-full ${t.line}`}>
              <motion.span
                className={`absolute inset-y-0 origin-left rounded-full ${i === 3 ? "bg-amber-400" : t.accent}`}
                style={{ left: `${r.from}%`, width: `${r.width}%` }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={reduce ? undefined : { scaleX: [0, 1, 1, 0] }}
                transition={{ duration: 6, times: [0, 0.15, 0.9, 1], delay: 0.3 + i * 0.45, repeat: Infinity, repeatDelay: 0.4, ease: EASE }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className={`mt-4 flex items-center gap-2 text-xs ${t.soft}`}>
        <span className="h-2.5 w-2.5 rotate-45 bg-amber-400" /> Launch date agreed up front
      </div>
    </div>
  );
}

function Build({ t, reduce, dark }: SketchProps) {
  const lines = [
    [14, 30],
    [8, 22, 18],
    [8, 40],
    [16, 26, 12],
    [8, 18],
    [24, 14],
  ];
  const colors = dark ? ["bg-brand-300", "bg-amber-300/80", "bg-white/30"] : ["bg-brand-600", "bg-amber-500/80", "bg-ink/20"];
  return (
    <div className="flex h-full gap-4">
      <div className="flex-1">
        <div className="mb-3 flex gap-1.5">
          {[0, 1, 2].map((d) => (
            <span key={d} className={`h-2 w-2 rounded-full ${t.line}`} />
          ))}
        </div>
        <div className="space-y-2.5">
          {lines.map((segments, row) => (
            <motion.div
              key={row}
              className="flex origin-left gap-1.5"
              initial={reduce ? false : { scaleX: 0, opacity: 0 }}
              animate={reduce ? undefined : { scaleX: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 6, times: [0, 0.08, 0.9, 1], delay: 0.2 + row * 0.35, repeat: Infinity, repeatDelay: 0.4, ease: EASE }}
            >
              {segments.map((w, s) => (
                <span key={s} className={`h-2 rounded-full ${colors[(row + s) % colors.length]}`} style={{ width: `${w}%` }} />
              ))}
            </motion.div>
          ))}
          {!reduce && (
            <motion.span className={`block h-3 w-1.5 ${t.accent}`} animate={reduce ? undefined : { opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} />
          )}
        </div>
      </div>
      {/* Commits landing one after another */}
      <div className="relative flex w-12 flex-col items-center justify-around py-2">
        <span className={`absolute inset-y-2 left-1/2 w-px -translate-x-1/2 ${t.line}`} />
        {[0, 1, 2, 3].map((c) => (
          <motion.span
            key={c}
            className={`relative h-3 w-3 rounded-full border-2 ${dark ? "border-brand-900" : "border-paper-2"} ${t.accent}`}
            initial={reduce ? false : { scale: 0 }}
            animate={reduce ? undefined : { scale: [0, 1, 1, 0] }}
            transition={{ duration: 6, times: [0, 0.08, 0.9, 1], delay: 0.8 + c * 0.9, repeat: Infinity, repeatDelay: 0.4 }}
          />
        ))}
      </div>
    </div>
  );
}

function Ship({ t, reduce, dark }: SketchProps) {
  const stages = ["Build", "Test", "Scan", "Deploy"];
  const green = dark ? "#4ade80" : "#16a34a";
  return (
    <div className="flex h-full flex-col justify-center gap-6">
      <div className="flex items-center">
        {stages.map((s, i) => (
          <div key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <motion.span
                className={`grid h-10 w-10 place-items-center rounded-full border-2 ${dark ? "border-white/15" : "border-ink/10"}`}
                initial={false}
                animate={{ backgroundColor: reduce ? green : ["rgba(0,0,0,0)", green, green, "rgba(0,0,0,0)"] }}
                transition={reduce ? { duration: 0 } : { duration: 6, times: [0, 0.06, 0.92, 1], delay: 0.4 + i * 0.6, repeat: Infinity, repeatDelay: 0.4 }}
              >
                <Check className="h-4 w-4 text-white" strokeWidth={3} />
              </motion.span>
              <span className={`text-[0.7rem] ${t.soft}`}>{s}</span>
            </div>
            {i < stages.length - 1 && (
              <div className={`mx-1 mb-6 h-0.5 flex-1 overflow-hidden rounded-full ${t.line}`}>
                <motion.span
                  className={`block h-full origin-left ${t.accent}`}
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={reduce ? undefined : { scaleX: [0, 1, 1, 0] }}
                  transition={{ duration: 6, times: [0, 0.06, 0.92, 1], delay: 0.7 + i * 0.6, repeat: Infinity, repeatDelay: 0.4 }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      <motion.div {...cycle(reduce, 3)} className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${t.chip}`}>
        <span className={t.ink}>Released to production</span>
        <span className={`font-mono text-[0.68rem] uppercase tracking-[0.14em] ${t.soft}`}>Rollback ready</span>
      </motion.div>
    </div>
  );
}

function Run({ t, reduce, dark }: SketchProps) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${t.chip}`}>
          <span className="relative flex h-2 w-2">
            {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-70" />}
            <span className="relative h-2 w-2 rounded-full bg-green-500" />
          </span>
          All systems healthy
        </span>
        <span className={`font-mono text-[0.62rem] uppercase tracking-[0.14em] ${t.soft}`}>Live</span>
      </div>
      <svg viewBox="0 0 300 80" className="h-20 w-full" preserveAspectRatio="none">
        <motion.path
          d="M0 50 H70 L82 50 L92 18 L104 70 L116 40 L126 50 H190 L200 50 L210 26 L222 64 L232 44 L242 50 H300"
          fill="none"
          stroke={dark ? "#86efac" : "#16a34a"}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={reduce ? undefined : { pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
          transition={{ duration: 3.2, times: [0, 0.75, 1], repeat: Infinity, ease: "linear" }}
        />
      </svg>
      <div className="grid grid-cols-3 gap-3">
        {["CPU", "Memory", "Errors"].map((m, i) => (
          <div key={m}>
            <p className={`text-[0.66rem] ${t.soft}`}>{m}</p>
            <div className={`mt-1.5 h-1.5 overflow-hidden rounded-full ${t.line}`}>
              <motion.span
                className={`block h-full origin-left rounded-full ${i === 2 ? "bg-green-500" : t.accent}`}
                style={{ width: i === 2 ? "8%" : i === 0 ? "38%" : "54%" }}
                animate={reduce ? undefined : { scaleX: [1, 0.8, 1] }}
                transition={{ duration: 2.6 + i, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
