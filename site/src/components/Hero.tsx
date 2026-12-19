"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Brain, Cloud, GitBranch, Shield } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "@/lib/router";
import { HeroStack } from "./HeroStack";

const EASE = [0.22, 1, 0.36, 1] as const;

/* The last word of the headline cycles through these. */
const WORDS = ["running.", "scaling.", "secure.", "ahead."];

const FACTS = [
  { value: "2022", label: "Founded in Nellore" },
  { value: "Pan-India", label: "Clients we serve" },
  { value: "AI · DevOps", label: "Core practice" },
  { value: "Founder-led", label: "Every engagement" },
];

/* The four practices, in the same order as the stack's plates (top to bottom). */
const PRACTICES = [
  { title: "AI & data", text: "Models, analytics and assistants built into your product.", icon: Brain, href: "/services#ai-solutions" },
  { title: "Delivery", text: "CI/CD pipelines, so every commit can ship safely.", icon: GitBranch, href: "/services#devops" },
  { title: "Cloud", text: "Right-sized AWS and Azure, migrated and run for you.", icon: Cloud, href: "/services#cloud-migration" },
  { title: "Security", text: "Hardening, monitoring and DPDP-aligned compliance.", icon: Shield, href: "/services#cybersecurity" },
];

/* How long the stack's idle tour rests on each practice. */
const TOUR_MS = 3200;

export const Hero = () => {
  const ref = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, -70]);

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setWordIndex((i) => (i + 1) % WORDS.length), 2600);
    return () => clearInterval(timer);
  }, [reduce]);

  return (
    <section ref={ref} className="relative overflow-hidden pb-14 pt-28 md:pb-20 md:pt-36">
      <div aria-hidden className="absolute inset-0 mesh-bg" />
      <div
        aria-hidden
        className="absolute inset-0 iso-grid-bg opacity-50 [mask-image:radial-gradient(65%_55%_at_75%_35%,black,transparent)]"
      />
      <CursorLight targetRef={ref} />

      <div className="shell relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
          <div>
            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              Infinite possibilities, logical solutions
            </motion.p>

            <h1 className="mt-6 font-serif text-[2.7rem] font-normal leading-[1.03] tracking-tightest text-ink sm:text-6xl lg:text-[4.6rem] 2xl:text-[5.8rem]">
              <motion.span
                className="block"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
              >
                Software that keeps your business
              </motion.span>
              <RotatingWord word={WORDS[wordIndex]} />
            </h1>

            <motion.p
              className="mt-7 max-w-[34rem] text-lg leading-relaxed text-ink-2 md:text-xl"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
            >
              IFLEON builds AI-powered software, automates delivery pipelines and runs secure cloud systems for
              businesses across India. One founder-led team, from first commit to production.
            </motion.p>

            <motion.div
              className="mt-9 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:gap-6"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
            >
              <Link to="/#contact" className="btn-primary shine-on-hover group !px-7 !py-3.5 text-[0.95rem]">
                Book a free consultation
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link to="/services" className="link-arrow group justify-center text-[0.95rem] sm:justify-start">
                See what we build
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.p
              className="mt-6 text-sm text-ink-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.7 }}
            >
              Free first consultation · Reply within 24 hours
            </motion.p>
          </div>

          <motion.div
            style={{ y: visualY }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.15, ease: EASE }}
            className="mx-auto mt-6 w-full max-w-[30rem] lg:mt-0 lg:max-w-[36rem] 2xl:mr-0 2xl:max-w-[40rem]"
          >
            <StackWithPractices />
          </motion.div>
        </div>

        {/* Credibility row */}
        <motion.dl
          className="mt-16 grid grid-cols-2 border-t border-line md:mt-24 md:grid-cols-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          {FACTS.map((fact, i) => (
            <div
              key={fact.label}
              className={`py-6 pr-4 ${i % 2 === 1 ? "border-l border-line pl-5" : ""} ${i > 0 ? "md:border-l md:border-line md:pl-6" : ""} ${i >= 2 ? "border-t border-line md:border-t-0" : ""}`}
            >
              <dt className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-ink-3">{fact.label}</dt>
              <dd className="mt-2 font-serif text-[1.45rem] text-ink md:text-[1.7rem]">{fact.value}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
};

/* Every word occupies the same grid cell, so the line never changes height or wraps differently. */
function RotatingWord({ word }: { word: string }) {
  return (
    <span className="relative inline-grid overflow-hidden pb-[0.1em] align-bottom">
      {WORDS.map((w) => (
        <span key={w} aria-hidden className="invisible col-start-1 row-start-1 italic">
          {w}
        </span>
      ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          className="col-start-1 row-start-1 italic text-brand-700"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/*
 * The stack with the four practices beneath it. Hovering a plate or a card highlights the pair and
 * fans the stack open. When nobody is pointing at it, a slow tour steps through the practices, so the
 * hero is alive on phones too (not with reduced motion).
 */
function StackWithPractices() {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const [tour, setTour] = useState(0);

  useEffect(() => {
    if (reduce || hover !== null) return;
    const timer = setInterval(() => setTour((t) => (t + 1) % PRACTICES.length), TOUR_MS);
    return () => clearInterval(timer);
  }, [reduce, hover]);

  const active = hover ?? (reduce ? null : tour);

  return (
    <div onPointerLeave={() => setHover(null)}>
      <HeroStack highlight={active ?? -1} onHover={setHover} spread={hover !== null} />
      <ul className="-mt-4 grid grid-cols-2 gap-2 sm:mt-0">
        {PRACTICES.map((p, i) => {
          const Icon = p.icon;
          const on = active === i;
          return (
            <li key={p.title}>
              <Link
                to={p.href}
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className={`relative flex h-full items-start gap-3 overflow-hidden rounded-2xl border p-3.5 transition-all duration-300 ${
                  on ? "border-brand-700 bg-brand-900 text-paper shadow-lift" : "border-line bg-white/70 text-ink hover:bg-white"
                }`}
              >
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${on ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-700"}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 font-serif text-lg leading-tight">
                    {p.title}
                    <ArrowUpRight className={`h-3.5 w-3.5 transition-opacity ${on ? "opacity-100" : "opacity-0"}`} />
                  </span>
                  <span className={`mt-0.5 block text-xs leading-snug ${on ? "text-brand-100/80" : "text-ink-3"}`}>{p.text}</span>
                </span>
                {/* The idle tour's timer: a thin line filling along the bottom of the current card */}
                {on && hover === null && !reduce && (
                  <motion.span
                    key={`tour-${tour}`}
                    aria-hidden
                    className="absolute bottom-0 left-0 h-[2px] bg-brand-300"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: TOUR_MS / 1000, ease: "linear" }}
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* A soft green light that follows the pointer across the hero (mouse only, never with reduced motion). */
function CursorLight({ targetRef }: { targetRef: React.RefObject<HTMLElement | null> }) {
  const light = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const section = targetRef.current;
    const el = light.current;
    if (!section || !el) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      const box = section.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - box.left}px`);
      el.style.setProperty("--y", `${e.clientY - box.top}px`);
      el.style.opacity = "1";
    };
    const onLeave = () => (el.style.opacity = "0");
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, [targetRef]);
  return (
    <div
      ref={light}
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
      style={{ background: "radial-gradient(520px circle at var(--x, 50%) var(--y, 30%), rgba(46,122,85,0.14), transparent 60%)" }}
    />
  );
}
