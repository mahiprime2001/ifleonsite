"use client";

import { type RefObject, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { type MotionValue, useMotionValue } from "framer-motion";

/* Small upward nudges (a trackpad settling) don't count as going up. */
const UP_THRESHOLD = 24;
const IDLE_MS = 160;

let jumpedAt = -Infinity;

/* True just after the track corrected the scroll position itself, so scroll-direction logic can ignore it. */
export const isLayoutJump = () => performance.now() - jumpedAt < 100;

/*
 * Progress (0 to 1) through a tall pinned section that only plays on the way down. Going up, the
 * section collapses to a single screen showing the step it was on, so it scrolls past like any other.
 * Every height change is matched by an equal scroll correction, so nothing moves on screen.
 *
 *   going down past it, then pausing → collapses behind the reader
 *   turning back halfway             → collapses, keeping its place; going down again resumes there
 *   back above it                    → full height again, from the first step
 */
export function useDownwardTrack(ref: RefObject<HTMLElement | null>, query = "(min-width: 1024px)"): { progress: MotionValue<number>; collapsed: boolean } {
  const progress = useMotionValue(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const root = document.documentElement;
    const wide = window.matchMedia(query);
    let isCollapsed = false;
    let lastY = window.scrollY;
    let up = 0;
    let travel = 0; // extra height while expanded
    let idle: ReturnType<typeof setTimeout> | undefined;

    const change = (next: boolean, y?: number) => {
      // The browser's own scroll anchoring would correct a second time.
      root.style.overflowAnchor = "none";
      isCollapsed = next;
      flushSync(() => setCollapsed(next));
      if (y !== undefined) {
        jumpedAt = performance.now();
        window.scrollTo({ top: y, behavior: "instant" });
      }
      lastY = window.scrollY;
      up = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => (root.style.overflowAnchor = "")));
    };

    const collapseBehind = () => {
      if (!wide.matches || isCollapsed || section.getBoundingClientRect().bottom > 0) return;
      travel = section.offsetHeight - window.innerHeight;
      progress.set(1);
      change(true, window.scrollY - travel);
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      clearTimeout(idle);
      idle = setTimeout(collapseBehind, IDLE_MS);
      if (!wide.matches || delta === 0) return;
      up = delta < 0 ? up - delta : 0;

      const rect = section.getBoundingClientRect();
      const top = rect.top + y;

      if (!isCollapsed) {
        travel = section.offsetHeight - window.innerHeight;
        if (rect.top >= window.innerHeight) progress.set(0);
        else if (delta > 0) progress.set(Math.max(progress.get(), Math.min(1, Math.max(0, -rect.top / travel))));
        // Turned back inside it, or just below it: keep the same picture on screen, at one screen's height.
        if (rect.top < 0 && up > UP_THRESHOLD) change(true, top + Math.max(0, -rect.top - travel));
      } else if (rect.top >= window.innerHeight) {
        progress.set(0);
        change(false);
      } else if (delta > 0 && rect.top <= 0 && progress.get() < 1) {
        change(false, top + progress.get() * travel);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    // A page restored further down starts with the section already behind it.
    idle = setTimeout(collapseBehind, IDLE_MS);
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(idle);
      root.style.overflowAnchor = "";
    };
  }, [ref, query, progress]);

  return { progress, collapsed };
}
