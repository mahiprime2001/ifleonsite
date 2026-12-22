"use client";

import { useSyncExternalStore } from "react";

/*
 * True on phones and touch screens, and for visitors who asked for reduced motion.
 * Scroll-linked effects (parallax, rotating rings, rising wordmark) are switched off there:
 * they recalculate on every scroll step and made scrolling stutter on phones.
 */
const QUERY = "(prefers-reduced-motion: reduce), (pointer: coarse), (max-width: 767px)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useCalmMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
