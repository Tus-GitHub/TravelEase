import type { MouseEvent } from "react";
import Link from "next/link";

/** The two ways to see Jagdamba Travellers: the normal pages, or the street you can walk down. */
export default function ViewSwitch({ hifi = false, onNormal, tone = "default" }: {
  hifi?: boolean;
  onNormal?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** "light" for use over a dark photograph. */
  tone?: "default" | "light";
}) {
  const item = "rounded-full px-3 py-1.5 text-xs font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500";
  const on = "bg-accent-500 text-primary-950";
  const off = tone === "light" ? "text-white/85 hover:text-white" : "text-muted hover:text-fg";
  return (
    <div role="group" aria-label="View" className={`view-switch inline-flex shrink-0 items-center gap-0.5 rounded-full border p-0.5 ${tone === "light" ? "border-white/25 bg-black/20" : "border-line bg-surface/70"}`}>
      <Link href="/" aria-current={hifi ? undefined : "true"} onClick={onNormal} className={`${item} ${hifi ? off : on}`}>
        Browse
      </Link>
      <Link href="/walk" prefetch={false} aria-current={hifi ? "true" : undefined} className={`${item} ${hifi ? on : off}`}>
        Walk in
      </Link>
    </div>
  );
}
