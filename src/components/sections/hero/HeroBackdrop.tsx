import type { CSSProperties } from "react";

/** Lantern motes: fixed positions so server and client markup always match. */
const MOTES: { left: string; top: string; s: number; dur: number; delay: number; dx: number; dy: number; o: number }[] = [
  { left: "8%", top: "72%", s: 5, dur: 9, delay: 0, dx: 40, dy: -160, o: 0.9 },
  { left: "18%", top: "84%", s: 4, dur: 11, delay: 2.2, dx: -30, dy: -190, o: 0.7 },
  { left: "29%", top: "66%", s: 6, dur: 10, delay: 4.1, dx: 25, dy: -150, o: 0.85 },
  { left: "41%", top: "88%", s: 3, dur: 8, delay: 1.3, dx: 50, dy: -210, o: 0.6 },
  { left: "53%", top: "75%", s: 5, dur: 12, delay: 5.6, dx: -45, dy: -170, o: 0.8 },
  { left: "64%", top: "82%", s: 4, dur: 9.5, delay: 3.2, dx: 35, dy: -200, o: 0.75 },
  { left: "72%", top: "64%", s: 6, dur: 13, delay: 0.8, dx: -20, dy: -140, o: 0.9 },
  { left: "83%", top: "79%", s: 3, dur: 8.5, delay: 6.4, dx: 30, dy: -180, o: 0.6 },
  { left: "91%", top: "70%", s: 5, dur: 10.5, delay: 2.9, dx: -40, dy: -160, o: 0.8 },
  { left: "36%", top: "58%", s: 3, dur: 11.5, delay: 7.1, dx: 20, dy: -130, o: 0.55 },
  { left: "58%", top: "92%", s: 4, dur: 9, delay: 4.8, dx: -25, dy: -220, o: 0.7 },
  { left: "4%", top: "60%", s: 4, dur: 12.5, delay: 8.2, dx: 45, dy: -150, o: 0.65 },
];

/** Sky furniture: clouds by day, stars by night. Fixed values so server and client markup match. */
const CLOUDS = [
  { top: "14%", w: 220, dur: 70, delay: -12, o: 0.55 },
  { top: "27%", w: 320, dur: 95, delay: -48, o: 0.4 },
  { top: "8%", w: 160, dur: 60, delay: -30, o: 0.5 },
];
const STARS = [
  [6, 10], [14, 24], [22, 8], [31, 18], [40, 6], [47, 26], [55, 12], [63, 5], [70, 22], [78, 9], [86, 19], [93, 7], [12, 38], [88, 36],
] as const;

/** The dashed route the traveller follows (shared by both colour schemes). */
const ROUTE = "M740 600c-170-100 390-100 150-255";

function Traveller({ color }: { color: string }) {
  // SMIL keeps the glow locked to the route at every aspect ratio of the
  // `slice`-scaled SVG; reduced motion hides it via `.fx-traveller`.
  return (
    <g className="fx-traveller">
      <circle r="9" fill={color} opacity=".18">
        <animateMotion dur="7s" repeatCount="indefinite" path={ROUTE} />
      </circle>
      <circle r="3.5" fill={color}>
        <animateMotion dur="7s" repeatCount="indefinite" path={ROUTE} />
      </circle>
    </g>
  );
}

/**
 * Hero atmosphere: aurora, grid, two ridge layers (parallaxed by
 * <HeroMotion /> via `data-depth`), a flowing dashed route with a glowing
 * traveller, and drifting lantern motes. All SVG/CSS — no canvas, no WebGL —
 * and fully painted in the first HTML.
 */
export default function HeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      data-hero-layer="1"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#faf8f4] dark:bg-[#050914]"
    >
      {/* Warm ivory + amber aura (light) / midnight + brass (dark) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_0%,rgba(245,158,11,0.12)_0%,transparent_55%),radial-gradient(ellipse_at_95%_40%,rgba(30,58,138,0.08)_0%,transparent_55%)] dark:bg-[radial-gradient(ellipse_at_10%_0%,#18345a_0%,transparent_55%),radial-gradient(ellipse_at_100%_45%,#332b22_0%,transparent_55%)]" />
      <div className="hero-aurora" />

      {/* Sun by day, moon by night: the focal glow behind the ridges */}
      <div data-depth="0.2" className="absolute inset-0">
        <div className="fx-sun" />
        {CLOUDS.map((c, i) => (
          <span key={i} className="fx-cloud dark:hidden" style={{ top: c.top, "--w": `${c.w}px`, "--dur": `${c.dur}s`, "--delay": `${c.delay}s`, "--o": c.o } as CSSProperties} />
        ))}
        {STARS.map(([x, y], i) => (
          <span key={i} className="fx-star hidden dark:block" style={{ left: `${x}%`, top: `${y}%`, "--delay": `${(i % 7) * 0.45}s` } as CSSProperties} />
        ))}
      </div>
      <div data-depth="0.15" className="absolute -inset-8 opacity-[0.06] dark:opacity-[0.04] [background-image:linear-gradient(#94a3b8_1px,transparent_1px),linear-gradient(90deg,#94a3b8_1px,transparent_1px)] dark:[background-image:linear-gradient(#93c5fd_1px,transparent_1px),linear-gradient(90deg,#93c5fd_1px,transparent_1px)] [background-size:64px_64px]" />

      {/* Far ridge */}
      <div data-depth="0.35" className="absolute -inset-x-10 bottom-0 h-2/3">
        <svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" fill="none">
          <path className="dark:hidden" d="M0 460 220 230 380 370 690 70 980 350 1170 180 1440 430V600H0Z" fill="#e6dfd1" fillOpacity=".75" />
          <path className="hidden dark:block" d="M0 460 220 230 380 370 690 70 980 350 1170 180 1440 430V600H0Z" fill="#13263b" fillOpacity=".5" />
          <path className="hidden dark:block" d="m570 186 120-116 120 116-82-36-38 22-44-26Z" fill="#93c5fd" fillOpacity=".08" />
        </svg>
      </div>

      {/* Lantern motes drift up between the ridges */}
      <div data-depth="0.55" className="absolute inset-0">
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="fx-mote"
            style={{ left: m.left, top: m.top, "--s": `${m.s}px`, "--dur": `${m.dur}s`, "--delay": `${m.delay}s`, "--dx": `${m.dx}px`, "--dy": `${m.dy}px`, "--o": m.o } as CSSProperties}
          />
        ))}
      </div>

      {/* Near ridge + the flowing route */}
      <div data-depth="0.7" className="absolute -inset-x-10 bottom-0 h-2/3">
        <svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full dark:hidden" fill="none">
          <path d="M0 540 320 380 580 490 900 300 1200 470 1440 330V600H0Z" fill="#dcd3c1" fillOpacity=".85" />
          <path className="fx-route-flow" d={ROUTE} stroke="#d97706" strokeOpacity=".4" strokeWidth="2" strokeDasharray="6 12" />
          <Traveller color="#d97706" />
        </svg>
        <svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 hidden h-full w-full dark:block" fill="none">
          <path d="M0 540 320 380 580 490 900 300 1200 470 1440 330V600H0Z" fill="#0b1828" />
          <path className="fx-route-flow" d={ROUTE} stroke="#fbbf24" strokeOpacity=".3" strokeWidth="2" strokeDasharray="6 12" />
          <Traveller color="#fbbf24" />
        </svg>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-canvas" />
    </div>
  );
}
