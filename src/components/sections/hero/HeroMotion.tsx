"use client";

import { useEffect, useRef } from "react";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion/env";
import { withMotion } from "@/lib/motion/load";

/**
 * Behaviour layer for the (server-rendered) hero. Renders an invisible anchor
 * and, once hydrated, wires:
 *  • scroll — backdrop layers sink at different speeds (`data-depth`) while
 *    the copy lifts, softens and recedes as the hero leaves the viewport;
 *  • pointer — depth layers drift opposite the cursor, the trip panel leans
 *    toward it (desktop mouse only).
 * The hero is fully visible and static without JS / under reduced motion.
 */
export default function HeroMotion() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = anchor.current?.closest("section");
    if (!section || prefersReducedMotion()) return;
    const layers = Array.from(section.querySelectorAll<HTMLElement>("[data-depth]"));
    const content = section.querySelector<HTMLElement>("[data-hero='content']");
    const copy = section.querySelector<HTMLElement>("[data-hero='copy']");
    const panel = section.querySelector<HTMLElement>("[data-hero='panel']");
    const cue = section.querySelector<HTMLElement>("[data-hero='scroll']");

    return withMotion(({ gsap, scheduleRefresh }) => {
      const ctx = gsap.context(() => {
        const scrub = { trigger: section, start: "top top", end: "bottom top", scrub: 0.6 };
        layers.forEach((layer) => {
          const depth = Number(layer.dataset.depth) || 0.3;
          gsap.to(layer, { y: depth * 220, ease: "none", scrollTrigger: scrub });
        });
        // Copy stays crisp for the first ~third of the scroll (CTAs remain usable), then recedes.
        if (copy) gsap.timeline({ scrollTrigger: scrub })
          .to(copy, { y: -30, ease: "none", duration: 0.35 })
          .to(copy, { y: -90, opacity: 0.25, filter: "blur(4px)", ease: "power1.in", duration: 0.65 });
        if (panel) gsap.to(panel, { y: -40, scale: 0.94, rotationX: 8, transformPerspective: 1000, opacity: 0.5, ease: "power1.in", scrollTrigger: scrub });
        if (cue) gsap.to(cue, { opacity: 0, y: 20, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "15% top", scrub: true } });
      }, section);

      // Pointer depth (desktop only).
      let removePointer = () => {};
      if (isFinePointer() && content) {
        const movers = layers.map((layer) => ({ depth: Number(layer.dataset.depth) || 0.3, x: gsap.quickTo(layer, "x", { duration: 1.2, ease: "power3.out" }) }));
        const leanX = panel ? gsap.quickTo(panel, "rotationY", { duration: 1, ease: "power3.out" }) : null;
        const shiftX = panel ? gsap.quickTo(panel, "x", { duration: 1, ease: "power3.out" }) : null;
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const nx = e.clientX / window.innerWidth - 0.5;
          movers.forEach((m) => m.x(-nx * m.depth * 70));
          leanX?.(nx * 7);
          shiftX?.(nx * 14);
        };
        section.addEventListener("pointermove", onMove, { passive: true });
        removePointer = () => section.removeEventListener("pointermove", onMove);
      }

      // Touch screens have no cursor, so give the depth layers a slow ambient drift instead.
      const drifts: Array<{ kill: () => void }> = [];
      if (!isFinePointer()) {
        layers.forEach((layer, i) => {
          const depth = Number(layer.dataset.depth) || 0.3;
          drifts.push(gsap.to(layer, { x: (i % 2 ? 1 : -1) * depth * 46, duration: 6 + i * 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 }));
        });
      }

      scheduleRefresh();
      return () => {
        drifts.forEach((d) => d.kill());
        removePointer();
        ctx.revert();
      };
    });
  }, []);

  return <span ref={anchor} hidden aria-hidden />;
}
