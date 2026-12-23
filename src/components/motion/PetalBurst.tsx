"use client";

import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";
import { prefersReducedMotion } from "@/lib/motion/env";
import { petals } from "@/lib/motion/petals";

/**
 * One burst of marigold petals around the tick on a "sent" screen. Put it inside a
 * `relative` element. Lottie is fetched only here, after something was sent, and the
 * tick never waits for it. Skipped under reduced motion.
 */
export default function PetalBurst() {
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!box.current || prefersReducedMotion()) return;
    let left = false;
    let burst: AnimationItem | undefined;
    import("lottie-web/build/player/lottie_light").then(
      ({ default: lottie }) => {
        if (left || !box.current) return;
        burst = lottie.loadAnimation({ container: box.current, renderer: "svg", loop: false, autoplay: true, animationData: petals() });
      },
      () => undefined,
    );
    return () => {
      left = true;
      burst?.destroy();
    };
  }, []);

  return <span ref={box} aria-hidden className="pointer-events-none absolute -inset-9" />;
}
