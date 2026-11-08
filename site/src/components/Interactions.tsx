"use client";

import { useEffect } from "react";

const MAGNETIC = ".btn-primary, .btn-secondary, [data-magnetic]";
const TILT = "[data-tilt]";

/*
 * Site-wide pointer effects, attached once (event delegation, no per-element wiring):
 * - buttons drift a few pixels towards the cursor ("magnetic"),
 * - elements marked data-tilt lean slightly towards it in 3D.
 * Only for a real mouse, and never when the visitor asked for reduced motion.
 */
export function Interactions() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    let current: HTMLElement | null = null;
    const reset = (el: HTMLElement) => {
      el.style.transition = "transform 450ms cubic-bezier(.22,1,.36,1)";
      el.style.transform = "";
    };

    const onMove = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const el = (target?.closest(MAGNETIC) ?? target?.closest(TILT)) as HTMLElement | null;
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5; // -0.5 … 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      el.style.transition = "transform 120ms ease-out";
      el.style.transform = el.matches(TILT)
        ? `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`
        : `translate(${(x * 10).toFixed(1)}px, ${(y * 8).toFixed(1)}px)`;
    };
    const onLeave = () => {
      if (current) reset(current);
      current = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, []);

  return null;
}
