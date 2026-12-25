"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { inWindow, markAway, tellStreet, whereTo } from "@/lib/hifi/stay.mjs";

/** Inside the window of the walk-in street: tells the street where it is and hands over what cannot stay in a window. */
export default function HallWindow() {
  const pathname = usePathname();
  useEffect(() => {
    if (!inWindow()) return;
    const report = () => tellStreet({ at: window.location.pathname + window.location.search + window.location.hash, title: document.title });
    report();
    // The title arrives a little after the page.
    const watch = new MutationObserver(report);
    watch.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
  }, [pathname]);

  // Opened at a part of the page, such as its booking form. The browser looks for it before the page is complete.
  useEffect(() => {
    if (!inWindow() || !window.location.hash) return;
    const part = window.location.hash.slice(1);
    const timers = [150, 900].map((ms) => window.setTimeout(() => window.scrollY < 40 && document.getElementById(part)?.scrollIntoView({ behavior: "instant" }), ms));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!inWindow()) return;
    function click(e: MouseEvent) {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link?.href || (link.target && link.target !== "_self")) return;
      const { kind, at } = whereTo(link.href, window.location.origin);
      if (kind === "away") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else if (kind === "signin") {
        markAway();
        link.target = "_top";
      } else if ((kind === "street" || kind === "plan" || kind === "staff") && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        tellStreet({ at });
      }
    }
    function submit(e: SubmitEvent) {
      if (!(e.target instanceof HTMLFormElement) || whereTo(e.target.action, window.location.origin).kind !== "signin") return;
      markAway();
      e.target.target = "_top";
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open], .control-popover")) tellStreet({ close: true });
    }
    document.addEventListener("click", click, true);
    document.addEventListener("submit", submit, true);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("submit", submit, true);
      window.removeEventListener("keydown", key);
    };
  }, []);
  return null;
}
