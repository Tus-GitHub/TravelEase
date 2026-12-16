import Image from "next/image";
import type { CSSProperties } from "react";
import Button from "@/components/common/Button";
import SearchForm from "@/components/forms/SearchForm";
import PhotoBackdrop from "@/components/sections/hero/PhotoBackdrop";
import HeroBackdrop from "@/components/sections/hero/HeroBackdrop";
import HeroMotion from "@/components/sections/hero/HeroMotion";
import TripChoices from "@/components/packages/TripChoices";
import ScrollCue from "@/components/sections/hero/ScrollCue";
import Magnetic from "@/components/motion/Magnetic";
import { TiltCard } from "@/components/cms/lazy-sections";
import { cmsText, cmsItems, type CmsSection } from "@/lib/cms";

const stats = [
  { value: "Planned", label: "Packages" },
  { value: "Together", label: "Weekend trips" },
  { value: "Your way", label: "Custom routes" },
];

/** Default cinematic hero photo (Hawa Mahal, Jaipur). The admin can override it with the Image background. */
const DEFAULT_HERO_PHOTO = "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=2000&q=80";

/** Inline CSS custom property helper for the staggered CSS choreography. */
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Homepage hero. The entrance is pure CSS (`fx-*` in globals.css) so it plays
 * from the first HTML without waiting for hydration; <HeroMotion /> then adds
 * scroll depth + pointer parallax. No canvas / WebGL here by design.
 */
export default function HeroSection({ cms }: { cms?: CmsSection } = {}) {
  const heroStats = cmsItems(cms) ?? stats;
  const imageUrl = cmsText(cms, "imageUrl");
  const appearance = cms?.appearance;
  const bgMode = appearance?.background ?? "default";
  const photoUrl = bgMode === "image" ? appearance?.imageUrl || DEFAULT_HERO_PHOTO : bgMode === "default" ? DEFAULT_HERO_PHOTO : "";
  const hasPhotoBg = photoUrl !== "";
  const light = appearance?.background === "light" || appearance?.background === "muted";
  const muted = hasPhotoBg ? "text-white/75" : light ? "text-muted" : "text-muted dark:text-white/70";
  const showVehicle = cms?.content.showVehicle !== false;
  const showSearch = cms?.content.showSearch === true;

  return (
    <section
      id={cms ? `section-${cms.id}` : undefined}
      data-cms-section={cms?.id}
      className={`relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 lg:pt-32 ${
        hasPhotoBg ? "text-white" : light ? "text-fg" : "text-fg dark:text-white"
      }`}
    >
      {hasPhotoBg ? <PhotoBackdrop src={photoUrl} overlay={appearance?.background === "image" ? appearance.overlay : 50} />
        : light ? <div data-hero-layer="1" className={`absolute inset-0 ${appearance?.background === "muted" ? "bg-surface-muted" : "bg-canvas"}`} /> : <HeroBackdrop />}

      <HeroMotion />

      <div
        data-hero="content"
        className={`section-container relative z-10 grid w-full items-center gap-12 ${showVehicle ? "lg:grid-cols-[1.05fr_0.95fr]" : "max-w-5xl"}`}
      >
        {/* ── copy ── */}
        <div data-hero="copy">
          <p
            data-hero="brand"
            className={`fx-hero-in inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.35em] ${muted}`}
            style={delay(0)}
          >
            <span className="fx-ping h-1.5 w-1.5 rounded-full bg-accent-400 text-accent-400 shadow-[0_0_10px_rgba(245,158,11,0.8)]" aria-hidden />
            {cmsText(cms, "brand", "Jagdamba Travellers")}
          </p>

          <h1 className="mt-5 break-words font-display text-[clamp(2.25rem,5.2vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.03em]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero="title-line" className="fx-hero-line" style={{ "--i": 0 } as CSSProperties}>
                {cmsText(cms, "title", "Less planning.")}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.12em]">
              <span
                data-hero="title-line"
                className={`fx-hero-line fx-sheen ${hasPhotoBg ? "fx-sheen-bright" : ""} font-serif text-[1.12em] font-semibold italic tracking-[-0.015em]`}
                style={{ "--i": 1 } as CSSProperties}
              >
                {cmsText(cms, "highlight", "More memories.")}
              </span>
            </span>
          </h1>

          <p data-hero="sub" className={`fx-hero-in mt-6 max-w-md text-lg leading-relaxed ${muted}`} style={delay(420)}>
            {cmsText(cms, "subtitle", "Ready-made getaways, weekend groups and trips shaped around you. Explore the itinerary, see what is included and make room for the memories.")}
          </p>

          <div data-hero="cta" className="fx-hero-in mt-8 flex flex-wrap gap-3.5" style={delay(560)}>
            <Magnetic className="btn-shine-idle fx-cta-glow" max={10}>
              <Button href={cmsText(cms, "primaryHref", "/booking")} variant="accent" size="lg" iconRight="arrow-right">
                {cmsText(cms, "primaryLabel", "Plan your trip")}
              </Button>
            </Magnetic>
            <Button
              href={cmsText(cms, "secondaryHref", "/vehicles")}
              variant={hasPhotoBg ? "glass" : "outline"}
              size="lg"
              className={hasPhotoBg ? "" : "dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"}
            >
              {cmsText(cms, "secondaryLabel", "Browse our fleet")}
            </Button>
          </div>

          <dl
            data-hero="stats"
            className={`mt-10 grid max-w-lg gap-4 border-t pt-6 ${heroStats.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"} ${hasPhotoBg ? "border-amber-300/15" : "border-line dark:border-amber-300/15"}`}
          >
            {heroStats.map((s, i) => (
              <div key={i} className={`fx-hero-in min-w-0 break-words ${i > 0 ? (hasPhotoBg ? "border-l border-white/10 pl-4" : "border-l border-line pl-4 dark:border-white/10") : ""}`} style={delay(720 + i * 110)}>
                <dt className="font-display text-base font-semibold sm:text-xl">{s.value}</dt>
                <dd className={`mt-1 text-[11px] uppercase tracking-[0.18em] ${muted}`}>{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ── trip panel / vehicle ── */}
        <div data-hero="panel" className={showVehicle ? "relative" : "hidden"}>
          {showVehicle && (
            <div
              className="pointer-events-none absolute -inset-6 -z-10 fx-breathe rounded-[2.5rem] bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.18),rgba(56,189,248,0.08)_55%,transparent_75%)] blur-2xl"
              aria-hidden
            />
          )}
          {showVehicle ? (
            <div className="fx-pop-in" style={delay(260)}>
              {imageUrl ? (
                <div data-hero="vehicle" className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-amber-300/20 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)]">
                  <Image src={imageUrl} alt={cmsText(cms, "imageAlt")} fill priority sizes="(max-width:1024px) 100vw,50vw" className="fx-kenburns object-cover" />
                </div>
              ) : (
                <TiltCard max={4}>
                  <TripChoices />
                </TiltCard>
              )}
            </div>
          ) : (
            <div data-hero="vehicle" />
          )}
        </div>

        {/* ── search (spans) ── */}
        <div data-hero="search" className={showSearch ? (showVehicle ? "fx-hero-in lg:col-span-2" : "fx-hero-in") : "hidden"} style={delay(900)}>
          {showSearch && <SearchForm />}
        </div>
      </div>

      <ScrollCue />
    </section>
  );
}
