import type * as Runtime from "./runtime";

export type MotionRuntime = typeof Runtime;

let pending: Promise<MotionRuntime> | undefined;

/**
 * GSAP + ScrollTrigger (~43 kB gzipped) as a separate chunk, so it no longer blocks the first
 * load of every page. All animations run in effects after the page is already visible, so they
 * look the same; they just start once this chunk has arrived.
 */
export function loadMotion(): Promise<MotionRuntime> {
  pending ??= import("./runtime").catch((error) => {
    pending = undefined;
    throw error;
  });
  return pending;
}

// Start downloading as soon as a component that animates is on the page, in parallel with
// hydration, so the chunk is usually ready by the time the first effect runs.
if (typeof window !== "undefined") void loadMotion().catch(() => undefined);

/**
 * Run `setup` once GSAP is available and return a React effect cleanup. If the component
 * unmounts before the chunk arrives, `setup` never runs. If the chunk fails to load, the page
 * simply stays static (content is always visible without JS animation); `onUnavailable` lets a
 * component jump to its final state instead (e.g. a counter showing its real value).
 */
export function withMotion(
  setup: (motion: MotionRuntime) => void | (() => void),
  onUnavailable?: () => void,
): () => void {
  let cancelled = false;
  let cleanup: void | (() => void);
  loadMotion()
    .then((motion) => {
      if (!cancelled) cleanup = setup(motion);
    })
    .catch(() => {
      if (!cancelled) onUnavailable?.();
    });
  return () => {
    cancelled = true;
    if (cleanup) cleanup();
  };
}
