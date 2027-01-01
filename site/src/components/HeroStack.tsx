"use client";

import { useEffect, useRef } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useInView,
  type MotionValue,
} from "framer-motion";
import { useCalmMotion } from "@/lib/useCalmMotion";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Top to bottom. Only the top layer is green, so the eye lands there first. */
export const LAYERS = [
  { n: "01", title: "AI & data", note: "models in production", tone: "accent" as const, art: "chart" as const, tools: ["Python", "TensorFlow", "PyTorch"] },
  { n: "02", title: "Delivery", note: "every commit shipped", tone: "paper" as const, art: "pipeline" as const, tools: ["Docker", "Kubernetes", "GitHub Actions"] },
  { n: "03", title: "Cloud", note: "right-sized infrastructure", tone: "paper" as const, art: "grid" as const, tools: ["AWS", "Azure", "Terraform"] },
  { n: "04", title: "Security", note: "locked down by default", tone: "paper" as const, art: "shield" as const, tools: ["Hardening", "Monitoring", "DPDP"] },
];

/* Tech badges floating around the stack: position (% of the box), which practice they belong to, depth. */
const BADGES = [
  { label: "Python", layer: 0, x: 8, y: 14, depth: 1.2 },
  { label: "TensorFlow", layer: 0, x: 70, y: 6, depth: 0.8 },
  { label: "Kubernetes", layer: 1, x: 84, y: 30, depth: 1.4 },
  { label: "Docker", layer: 1, x: 0, y: 40, depth: 0.9 },
  { label: "AWS", layer: 2, x: 88, y: 58, depth: 1.1 },
  { label: "Terraform", layer: 2, x: 2, y: 66, depth: 1.3 },
  { label: "DPDP", layer: 3, x: 76, y: 84, depth: 0.7 },
  { label: "Monitoring", layer: 3, x: 58, y: 93, depth: 1 },
];

/*
 * "The IFLEON stack": four isometric plates, one per practice, each with a small animated sketch.
 * They assemble on load, spread apart as the page scrolls, data rises through them, and tech badges
 * float around them. On a mouse-driven screen the stack tilts towards the pointer; the plate under it
 * (or the one chosen from outside via `highlight`) lifts out and shows its tools. Pure CSS 3D
 * transforms, so phones handle it smoothly; with reduced motion the stack is simply shown, still.
 */
export function HeroStack({
  className = "",
  highlight,
  onHover,
  spread = false,
}: {
  className?: string;
  /** Lift this plate (index, top = 0) from outside, e.g. when its caption is hovered; -1 for none. */
  highlight?: number;
  /** Called with the plate under the pointer (or null when it leaves). */
  onHover?: (index: number | null) => void;
  /** Fan the plates further apart. */
  spread?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  // Looping details only run while the stack is on screen (they rewrote styles every frame, even scrolled away).
  const inView = useInView(ref, { margin: "120px" });
  const still = !!reduce || !inView;

  // Distance between plates: assembles from 0, then opens up while the hero scrolls away.
  const base = useMotionValue(reduce ? 78 : 0);
  const extra = useSpring(useMotionValue(0), { stiffness: 140, damping: 22 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 30%", "end start"] });
  const calm = useCalmMotion();
  const scrollSpread = useMotionValue(60);
  useEffect(() => scrollSpread.set(calm ? 0 : 60), [calm, scrollSpread]);
  const gap = useTransform([base, scrollYProgress, extra, scrollSpread], ([b, p, e, w]: number[]) => b + Math.max(0, p) * w + e);

  // Pointer tilt (fine pointers only).
  const tiltX = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const tiltY = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const rotateX = useTransform(tiltY, (v) => 56 + v * 8);
  const rotateZ = useTransform(tiltX, (v) => -36 + v * 10);
  const hovered = useMotionValue(-1);
  const active = highlight ?? -1;

  useEffect(() => {
    extra.set(spread && !reduce ? 34 : 0);
  }, [extra, spread, reduce]);

  useEffect(() => {
    if (highlight !== undefined) hovered.set(highlight);
  }, [highlight, hovered]);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(base, 78, { duration: 0.9, delay: 0.1, ease: EASE });
    return () => controls.stop();
  }, [base, reduce]);

  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      tiltX.set(Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width - 0.5) * 2)));
      tiltY.set(Math.max(-1, Math.min(1, ((e.clientY - box.top) / box.height - 0.5) * 2)));
    };
    const onLeave = () => {
      tiltX.set(0);
      tiltY.set(0);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce, tiltX, tiltY]);

  return (
    <div
      ref={ref}
      className={`relative aspect-square w-full ${className}`}
      style={{ perspective: "1800px" }}
      role="img"
      aria-label="The IFLEON stack: AI and data, delivery, cloud and security, built and run by one team"
    >
      {/* Floating tech badges, drifting with the pointer at different depths */}
      {BADGES.map((b, i) => (
        <Badge key={b.label} badge={b} index={i} on={active === b.layer} tiltX={tiltX} tiltY={tiltY} reduce={still || calm} />
      ))}

      {/* Data rising through the stack (bottom plate to top) */}
      {!still && (
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[30%] h-[52%] w-24 -translate-x-1/2">
          {Array.from({ length: 7 }, (_, i) => (
            <motion.span
              key={i}
              className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-brand-500 shadow-[0_0_10px_2px_rgba(46,122,85,0.45)]"
              style={{ left: `${12 + ((i * 37) % 76)}%` }}
              initial={{ bottom: "0%", opacity: 0 }}
              animate={{ bottom: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 3.2, delay: 2 + i * 0.55, repeat: Infinity, ease: "easeIn" }}
            />
          ))}
        </div>
      )}

      {/* Centring wrapper (plain transform), then the rotated 3D stage (framer transform). */}
      <div className="absolute left-1/2 top-[58%] w-[60%] -translate-x-1/2 -translate-y-1/2">
        <motion.div
          className="relative aspect-[1.32]"
          style={{ rotateX, rotateZ, transformStyle: "preserve-3d" }}
        >
          {/* Soft floor shadow */}
          <div
            aria-hidden
            className="absolute inset-[-8%] rounded-[2.5rem] bg-brand-900/15 blur-2xl"
            style={{ transform: "translateZ(-30px)" }}
          />
          {[...LAYERS].reverse().map((layer) => (
            <Plate
              key={layer.n}
              layer={layer}
              index={LAYERS.indexOf(layer)}
              gap={gap}
              hovered={hovered}
              reduce={still}
              onHover={onHover}
              active={active === LAYERS.indexOf(layer)}
            />
          ))}
        </motion.div>
      </div>

      {/* The lifted plate's tools, as a floating card */}
      <AnimatePresence>
        {active >= 0 && (
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="pointer-events-none absolute bottom-[3%] left-0 z-10 hidden rounded-2xl sm:block border border-line bg-white/90 px-4 py-3 shadow-lift backdrop-blur-md"
          >
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-brand-700">
              {LAYERS[active].n} · {LAYERS[active].title}
            </p>
            <p className="mt-1.5 flex flex-wrap gap-1.5">
              {LAYERS[active].tools.map((t) => (
                <span key={t} className="rounded-full bg-brand-50 px-2 py-0.5 text-[0.72rem] font-medium text-brand-800">
                  {t}
                </span>
              ))}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Badge({
  badge,
  index,
  on,
  tiltX,
  tiltY,
  reduce,
}: {
  badge: (typeof BADGES)[number];
  index: number;
  on: boolean;
  tiltX: MotionValue<number>;
  tiltY: MotionValue<number>;
  reduce: boolean;
}) {
  // Nearer badges (higher depth) move further with the pointer.
  const x = useTransform(tiltX, (v) => v * 14 * badge.depth);
  const y = useTransform(tiltY, (v) => v * 10 * badge.depth);
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute z-[5] hidden sm:block"
      style={{ left: `${badge.x}%`, top: `${badge.y}%`, x, y }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.5 + index * 0.05, ease: EASE }}
    >
      <motion.span
        className={`block whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[0.66rem] tracking-[0.04em] shadow-soft transition-colors duration-300 ${
          on ? "border-brand-700 bg-brand-700 text-white" : "border-line bg-white/85 text-ink-2 backdrop-blur-sm"
        }`}
        animate={reduce ? undefined : { y: [0, -7, 0] }}
        transition={{ duration: 4 + (index % 3), repeat: Infinity, ease: "easeInOut", delay: index * 0.4 }}
      >
        {badge.label}
      </motion.span>
    </motion.span>
  );
}

function Plate({
  layer,
  index,
  gap,
  hovered,
  reduce,
  onHover,
  active,
}: {
  layer: (typeof LAYERS)[number];
  index: number;
  gap: MotionValue<number>;
  hovered: MotionValue<number>;
  reduce: boolean;
  onHover?: (index: number | null) => void;
  active: boolean;
}) {
  const level = LAYERS.length - 1 - index; // bottom plate = 0
  const rawZ = useTransform([gap, hovered], ([g, h]: number[]) => level * g + (h === index ? 28 : 0));
  const z = useSpring(rawZ, { stiffness: 200, damping: 24 });
  const accent = layer.tone === "accent";

  return (
    <motion.div
      className={`absolute inset-0 overflow-hidden rounded-[1.4rem] border p-[7%] transition-[border-color,box-shadow] duration-300 ${
        accent ? "border-brand-800 bg-brand-700 text-paper" : `bg-white text-ink ${active ? "border-brand-600" : "border-line-strong"}`
      }`}
      style={{
        z,
        transformStyle: "preserve-3d",
        boxShadow: accent
          ? "0 30px 60px -30px rgba(15,58,40,0.55)"
          : active
            ? "0 30px 60px -26px rgba(23,88,59,0.45)"
            : "0 24px 50px -32px rgba(60,48,30,0.45)",
      }}
      onPointerEnter={() => {
        hovered.set(index);
        onHover?.(index);
      }}
      onPointerLeave={() => {
        hovered.set(-1);
        onHover?.(null);
      }}
    >
      <div className="absolute bottom-[8%] left-[7%] right-[7%] flex items-end justify-between">
        <div>
          <p className={`font-mono text-[0.55rem] uppercase tracking-[0.2em] sm:text-[0.62rem] ${accent ? "text-brand-200" : "text-ink-3"}`}>
            {layer.n} · {layer.note}
          </p>
          <p className={`mt-1 font-serif text-lg leading-none sm:text-2xl ${accent ? "text-paper" : "text-ink"}`}>{layer.title}</p>
        </div>
        <span className="relative flex h-2 w-2">
          {active && !reduce && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${accent ? "bg-brand-200" : "bg-brand-500"}`} />}
          <span className={`relative h-2 w-2 rounded-full ${accent ? "bg-brand-200" : "bg-brand-600"}`} />
        </span>
      </div>

      <div className="absolute right-[7%] top-[9%] h-[46%] w-[58%]">
        <Art kind={layer.art} reduce={reduce} />
      </div>

      {/* Signal ripple, passing upward from the bottom plate to the top */}
      {!reduce && (
        <motion.span
          aria-hidden
          className={`pointer-events-none absolute left-1/2 top-1/2 -ml-8 -mt-8 h-16 w-16 rounded-full border-2 ${
            accent ? "border-brand-200" : "border-brand-500"
          }`}
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: [0.2, 2.2], opacity: [0, 0.7, 0] }}
          transition={{ duration: 1.6, delay: 1.8 + level * 0.35, repeat: Infinity, repeatDelay: 1.6, ease: "easeOut" }}
        />
      )}
    </motion.div>
  );
}

/* Tiny product sketches drawn with divs, each quietly alive: a chart, a pipeline, a server grid, a lock. */
function Art({ kind, reduce }: { kind: (typeof LAYERS)[number]["art"]; reduce: boolean }) {
  if (kind === "chart") {
    return (
      <div className="flex h-full items-end gap-[6%]">
        {[38, 62, 48, 80, 66, 92].map((h, i) => (
          <motion.span
            key={i}
            className="flex-1 origin-bottom rounded-t-md bg-brand-300/80"
            style={{ height: `${h}%` }}
            initial={{ scaleY: 0 }}
            animate={reduce ? { scaleY: 1 } : { scaleY: [1, 0.72 + ((i * 13) % 20) / 100, 1] }}
            transition={
              reduce
                ? { duration: 0.6, delay: 0.5 + i * 0.05, ease: EASE }
                : { duration: 2.6, delay: 1.2 + i * 0.15, repeat: Infinity, ease: "easeInOut" }
            }
          />
        ))}
      </div>
    );
  }
  if (kind === "pipeline") {
    return (
      <div className="relative flex h-full items-center">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-1 items-center last:flex-none">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-50 ring-2 ring-brand-600 sm:h-6 sm:w-6">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
            </span>
            {i < 4 && <span className="h-[2px] flex-1 bg-brand-200" />}
          </div>
        ))}
        {/* A release travelling along the pipeline */}
        {!reduce && (
          <motion.span
            aria-hidden
            className="absolute top-1/2 -mt-1.5 h-3 w-3 rounded-full bg-brand-600 shadow-[0_0_10px_3px_rgba(46,122,85,0.5)]"
            animate={{ left: ["0%", "92%"], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut", delay: 1.5 }}
          />
        )}
      </div>
    );
  }
  if (kind === "grid") {
    return (
      <div className="grid h-full grid-cols-6 gap-[5%]">
        {Array.from({ length: 12 }, (_, i) => {
          const lit = [1, 4, 6, 9, 11].includes(i);
          return (
            <motion.span
              key={i}
              className={`rounded-[4px] ${lit ? "bg-brand-500" : "bg-paper-3"}`}
              animate={reduce || !lit ? undefined : { opacity: [1, 0.35, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: (i * 0.37) % 2, ease: "easeInOut" }}
            />
          );
        })}
      </div>
    );
  }
  return (
    <div className="flex h-full items-center gap-[8%]">
      <span className="relative grid aspect-square h-full place-items-center overflow-hidden rounded-xl bg-brand-50">
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2 text-brand-700" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        {/* Scan line sweeping over the lock */}
        {!reduce && (
          <motion.span
            aria-hidden
            className="absolute inset-x-0 h-[2px] bg-brand-500/70 shadow-[0_0_8px_2px_rgba(46,122,85,0.35)]"
            animate={{ top: ["8%", "92%", "8%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </span>
      <div className="flex flex-1 flex-col gap-[14%]">
        <span className="h-2 w-[90%] rounded-full bg-paper-3" />
        <span className="h-2 w-[70%] rounded-full bg-paper-3" />
        <span className="h-2 w-[80%] rounded-full bg-brand-200" />
      </div>
    </div>
  );
}
