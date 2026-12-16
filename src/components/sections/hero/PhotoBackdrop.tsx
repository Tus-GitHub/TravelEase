import Image from "next/image";

/**
 * Cinematic photo backdrop for the hero. The photo is optimised by next/image
 * (priority, so it is preloaded for LCP) and slowly pushes in; <HeroMotion />
 * drifts the wrapper via `data-depth`. The overlays keep the white headline
 * readable: a left-weighted wash on desktop, an even one on phones, a warm
 * golden glow at the horizon and a fade into the page below. CSS only.
 */
export default function PhotoBackdrop({ src, overlay = 50 }: { src: string; overlay?: number }) {
  const wash = Math.min(0.9, Math.max(0.2, overlay / 100));
  return (
    <div aria-hidden="true" data-hero-layer="1" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0b1220]">
      <div data-depth="0.3" className="absolute -inset-y-24 -inset-x-8">
        <Image src={src} alt="" fill priority quality={50} sizes="100vw" className="fx-kenburns object-cover" />
      </div>
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, rgba(4,7,15,${wash + 0.28}) 0%, rgba(4,7,15,${wash}) 48%, rgba(4,7,15,${wash * 0.45}) 100%)` }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_85%,rgba(245,158,11,0.28),transparent_55%)] mix-blend-screen" />
      <div className="absolute inset-0 shadow-[inset_0_0_160px_rgba(0,0,0,0.55)]" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-canvas" />
    </div>
  );
}
