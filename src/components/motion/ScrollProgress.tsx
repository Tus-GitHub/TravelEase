"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Reading-progress rail with a small plane riding its leading edge, plus an
 * amber/sky sweep across the top edge on every route change.
 * Updates on scroll and geometry changes only; no idle animation loop.
 */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
      const p = plane.current, track = bar.current?.parentElement;
      if (p && track) {
        // Stay inside the rail: the plane's nose sits on the bar's leading edge.
        const x = Math.max(0, progress * track.clientWidth - p.offsetWidth);
        p.style.transform = `translate3d(${x}px, 0, 0)`;
        p.style.opacity = progress > 0.004 && progress < 0.996 ? "1" : "0";
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Streamed catalogue sections change the height after first paint.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, []);

  return <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-fg/5">
    <div ref={bar} data-scroll-progress className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-tech-400 via-accent-400 to-accent-500" />
    {/* Keyed on the route so the sweep replays on every navigation. */}
    <div key={pathname} className="fx-route-sweep absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-accent-400 to-tech-400 shadow-[0_0_14px_rgba(245,158,11,0.7)]" />
    <span
      ref={plane}
      className="absolute left-0 top-[-7px] block opacity-0 transition-opacity duration-300 will-change-transform motion-reduce:hidden"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 rotate-90 text-accent-500 drop-shadow-[0_0_6px_rgba(245,158,11,0.8)]" fill="currentColor">
        <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
      </svg>
    </span>
  </div>;
}
