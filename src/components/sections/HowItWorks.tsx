"use client";

import { useEffect, useRef } from "react";
import Section from "@/components/common/Section";
import Icon from "@/components/common/Icon";
import { prefersReducedMotion } from "@/lib/motion/env";
import { withMotion } from "@/lib/motion/load";
import type { IconName } from "@/types";
import { cmsHeading, cmsItems, type CmsSection } from "@/lib/cms";

const steps: { n: string; title: string; body: string; icon: IconName }[] = [
  { n: "01", title: "Plan", body: "Tell us the route, the dates and the kind of vehicle. Get a transparent, all-in quote.", icon: "map-pin" },
  { n: "02", title: "Choose", body: "Compare chauffeur-driven options — sedans to coaches — with real photos and pricing.", icon: "car" },
  { n: "03", title: "Book", body: "Confirm in a tap. Book now, pay offline. Your driver's details arrive before pickup.", icon: "check" },
  { n: "04", title: "Travel", body: "Door to door with a verified driver. Change plans mid-trip? We adjust, no drama.", icon: "arrow-right" },
];

/**
 * "Journey track": on desktop a road runs above the steps and a car drives
 * along it as you scroll, lighting each stop (and its card) as it passes.
 * Cards flip up in 3D on entry. Static and fully readable without JS or
 * under reduced motion (track shows complete, every stop lit).
 */
export default function HowItWorks({ cms }: { cms?: CmsSection } = {}) {
  const entries = (cmsItems(cms) as typeof steps | undefined) ?? steps;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stops = Array.from(el.querySelectorAll<HTMLElement>("[data-hiw='stop']"));
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-hiw='step']"));
    const light = (upTo: number) => {
      stops.forEach((s, i) => (s.dataset.lit = String(i <= upTo)));
      cards.forEach((c, i) => (c.dataset.lit = String(i <= upTo)));
    };
    if (prefersReducedMotion()) { light(entries.length - 1); return; }

    // Everything below needs GSAP, which loads in the background. Until it arrives (or if it
    // never does) the markup stays in its fully lit, readable state.
    return withMotion(({ gsap, DURATION, EASE, scheduleRefresh }) => {
      light(-1);
      const q = gsap.utils.selector(el);
      const ctx = gsap.context(() => {
        const rail = q<HTMLElement>("[data-hiw='rail']")[0];
        const car = q<HTMLElement>("[data-hiw='car']")[0];
        const fill = q<HTMLElement>("[data-hiw='fill']")[0];
        const track = q<HTMLElement>("[data-hiw='track']")[0];
        if (rail && car && fill && track && getComputedStyle(track).display !== "none") {
          const last = Math.max(1, entries.length - 1);
          gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
              end: "bottom 55%",
              scrub: 0.8,
              invalidateOnRefresh: true,
              onUpdate: (self) => light(Math.floor(self.progress * last + 0.02)),
            },
          })
            .fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0)
            .fromTo(car, { x: 0 }, { x: () => rail.offsetWidth, ease: "none" }, 0)
            .fromTo(car, { rotation: -4 }, { rotation: 4, ease: "sine.inOut", yoyo: true, repeat: 7 }, 0);
        } else {
          // Mobile: no track — light each card as it arrives.
          cards.forEach((card) =>
            gsap.timeline({ scrollTrigger: { trigger: card, start: "top 70%", once: true, onEnter: () => { card.dataset.lit = "true"; } } }),
          );
        }

        cards.forEach((card, i) => {
          gsap.from(card, {
            opacity: 0,
            y: 70,
            rotationX: -35,
            transformPerspective: 900,
            transformOrigin: "50% 100%",
            duration: DURATION.reveal + 0.3,
            delay: i * 0.08,
            ease: EASE.expo,
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          });
          gsap.fromTo(
            card.querySelector("[data-hiw='dot']"),
            { scale: 0, rotation: -90 },
            { scale: 1, rotation: 0, duration: DURATION.reveal, ease: EASE.pop, delay: 0.25 + i * 0.08, scrollTrigger: { trigger: card, start: "top 88%", once: true } },
          );
        });
      }, el);
      scheduleRefresh();
      return () => ctx.revert();
    });
  }, [entries.length]);

  const cols = entries.length || 1;
  const inset = `${50 / cols}%`;

  return (
    <Section
      bg="white"
      eyebrow="The Journey"
      title="Four steps, one seamless trip"
      subtitle="From first idea to arrival — planned around you, driven for you."
      {...cmsHeading(cms)}
    >
      <div ref={root}>
        {/* ── journey track: sticky strip on phones/tablets, inline on desktop ── */}
        <div data-hiw="track" aria-hidden className="sticky top-[4.25rem] z-10 -mx-4 mb-6 h-12 bg-surface/80 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:mb-10 lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
          <div data-hiw="rail" className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-line/70 dark:bg-white/10" style={{ left: inset, right: inset }}>
            <div className="absolute inset-0 rounded-full [background:repeating-linear-gradient(90deg,transparent_0_10px,rgb(148_163_184/.35)_10px_20px)]" />
            <div data-hiw="fill" className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-accent-500 via-amber-400 to-tech-400 shadow-[0_0_16px_rgba(245,158,11,0.55)]" />
            <div data-hiw="car" className="absolute left-0 top-1/2 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full bg-accent-500 text-slate-950 shadow-[0_0_0_6px_rgba(245,158,11,0.18),0_10px_30px_-6px_rgba(245,158,11,0.7)]">
              <Icon name="car" className="h-5 w-5" />
            </div>
          </div>
          <div className="grid h-full" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {entries.map((_, i) => (
              <div key={i} className="flex items-center justify-center">
                <span data-hiw="stop" data-lit="true" className="fx-stop relative z-0 h-3.5 w-3.5 rounded-full border-2 border-accent-500 bg-surface" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {entries.map((s, i) => (
            // Outer wrapper takes the GSAP entrance; the inner card keeps its
            // CSS hover transitions (mixing both on one node makes GSAP lag).
            <div key={i} data-hiw="step" data-lit="true" className="group h-full">
            <div className="fx-border-glow relative h-full rounded-3xl border border-line/80 bg-surface p-6 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.05)] transition-[border-color,box-shadow,transform] duration-500 group-hover:-translate-y-1.5 group-hover:border-amber-400/40 group-hover:shadow-[0_24px_60px_-16px_rgba(245,158,11,0.16)] group-data-[lit=true]:border-amber-400/35 group-data-[lit=true]:shadow-[0_24px_60px_-20px_rgba(245,158,11,0.22)]">
              <div className="luxury-hairline pointer-events-none absolute inset-x-8 top-0 opacity-60" aria-hidden />
              <div className="flex items-start justify-between">
                <div
                  data-hiw="dot"
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-400 transition-colors duration-500 group-hover:bg-accent-500 group-hover:text-slate-950 group-data-[lit=true]:bg-accent-500 group-data-[lit=true]:text-slate-950"
                >
                  <Icon name={s.icon} className="h-5 w-5" />
                </div>
                <span className="font-serif text-4xl font-semibold italic leading-none text-amber-400/25 transition-colors duration-500 group-hover:text-amber-400/45 group-data-[lit=true]:text-amber-400/60">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-6 font-display text-xl font-bold text-fg">{s.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
