"use client";

import { useEffect } from "react";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion/env";

/**
 * One delegated pointer listener for the whole site: whatever `.fx-glow`
 * element is under a mouse pointer gets `--mx` / `--my` (in px) so its CSS
 * radial highlight follows the cursor. No per-card listeners, no React state,
 * nothing on touch devices or under reduced motion. Renders nothing.
 */
export default function PointerGlow() {
  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return;
    let frame = 0;
    let last: PointerEvent | null = null;

    const paint = () => {
      frame = 0;
      const e = last;
      if (!e || !(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>(".fx-glow");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
