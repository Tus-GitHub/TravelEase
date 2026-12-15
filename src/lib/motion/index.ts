import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  // Keep scrub animations from lurching to catch up after a dropped frame.
  gsap.ticker.lagSmoothing(0);
}

export { prefersReducedMotion, isFinePointer, hasWebGL } from "./env";

export { gsap, ScrollTrigger };
