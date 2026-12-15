"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";

/**
 * Rolls a number from its previous value to the new one (price totals,
 * counters). Writes straight to the DOM node — no React re-render per frame.
 * Jumps instantly under reduced motion.
 */
export default function AnimatedNumber({
  value,
  format = (n) => Math.round(n).toLocaleString("en-IN"),
  className,
  duration = 0.9,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced || from.current === value) {
      el.textContent = format(value);
      from.current = value;
      return;
    }
    // `from` tracks the number on screen, so a change mid-roll continues smoothly.
    const controls = animate(from.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => { from.current = n; el.textContent = format(n); },
    });
    return () => controls.stop();
    // `format` is usually an inline arrow; animating on value changes only is intended.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced, duration]);

  return <span ref={ref} className={className}>{format(value)}</span>;
}
