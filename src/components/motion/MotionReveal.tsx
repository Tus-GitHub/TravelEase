"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { gsap } from "gsap";
import { prefersReducedMotion } from "@/lib/motion/env";
import { withMotion } from "@/lib/motion/load";

export type RevealVariant = "rise" | "fan" | "flip" | "zoom" | "slide";

const FROM: Record<RevealVariant, (i: number) => gsap.TweenVars> = {
  /** Fade + rise + de-blur. The default for content cards. */
  rise: () => ({ opacity: 0, y: 48, scale: 0.97, filter: "blur(10px)" }),
  /** Cards dealt onto the table: alternate tilt, rising from below. */
  fan: (i) => ({ opacity: 0, y: 90, rotation: i % 2 ? 7 : -7, scale: 0.9, transformOrigin: "50% 100%" }),
  /** Cards flip up from the floor in 3D. */
  flip: () => ({ opacity: 0, y: 60, rotationX: -38, transformPerspective: 900, transformOrigin: "50% 100%" }),
  /** Pop out of depth. */
  zoom: () => ({ opacity: 0, scale: 0.82, filter: "blur(12px)" }),
  /** Sweep in from alternating sides. */
  slide: (i) => ({ opacity: 0, x: i % 2 ? 80 : -80, filter: "blur(8px)" }),
};

/**
 * Scroll-driven staggered entrance for a group of server-rendered children.
 * Uses ScrollTrigger.batch so a whole row animates as one wave rather than
 * card-by-card. Targets `[data-reveal]` descendants, or the direct children
 * when none are marked. Content stays fully visible without JS and under
 * prefers-reduced-motion.
 */
export default function MotionReveal({
  children,
  className = "",
  variant = "rise",
  stagger = 0.11,
  duration = 1.05,
  start = "top 88%",
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  stagger?: number;
  duration?: number;
  start?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const marked = el.querySelectorAll<HTMLElement>("[data-reveal]");
    const items = marked.length ? Array.from(marked) : (Array.from(el.children) as HTMLElement[]);
    if (!items.length) return;

    return withMotion(({ gsap, ScrollTrigger, scheduleRefresh }) => {
      const ctx = gsap.context(() => {
        items.forEach((item, i) => gsap.set(item, FROM[variant](i)));
        ScrollTrigger.batch(items, {
          start,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
              rotation: 0,
              rotationX: 0,
              filter: "blur(0px)",
              duration,
              ease: "expo.out",
              stagger,
              overwrite: true,
              clearProps: "filter,transform",
            }),
        });
      }, el);
      scheduleRefresh();
      return () => ctx.revert();
    });
  }, [variant, stagger, duration, start]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
