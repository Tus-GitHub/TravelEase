"use client";

import { useEffect, useRef, useState } from "react";

import { WINDOW, whereTo } from "@/lib/hifi/stay.mjs";

/** Pages whose own title is only the name of the company. */
const NAMES: Record<string, string> = {
  "/login": "Sign in",
  "/signup": "Create an account",
  "/forgot-password": "Forgotten password",
  "/reset-password": "New password",
  "/profile": "My account",
  "/profile/bookings": "My bookings",
  "/profile/saved": "Saved plans",
  "/profile/support": "Support messages",
};

function nameOf(at: string, title: string) {
  const path = at.split(/[?#]/)[0];
  return NAMES[path] ?? (path.startsWith("/profile/bookings/") ? "Your booking" : path.startsWith("/profile/support/") ? "Support message" : title.split(/ [—|–] /)[0]);
}

interface Props {
  /** The address to open. Afterwards the window moves on by itself. */
  src: string;
  /** What the button at its top left goes back to. */
  back: string;
  onBack: () => void;
  onClose: () => void;
  onMove: (at: string) => void;
}

/** A page of the site in a window over the street, so everything on it, and wherever it leads, stays in the walk-in view. */
export default function PageWindow({ src, back, onBack, onClose, onMove }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [title, setTitle] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function hear(e: MessageEvent) {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const news = e.data?.hall as { at?: string; title?: string; close?: boolean } | undefined;
      if (!news) return;
      if (news.close) return onBack();
      if (typeof news.at !== "string") return;
      if (whereTo(news.at, window.location.origin).kind === "page" && news.title) setTitle(nameOf(news.at, news.title));
      onMove(news.at);
    }
    function key(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onBack();
    }
    window.addEventListener("message", hear);
    document.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("message", hear);
      document.removeEventListener("keydown", key);
    };
  }, [onBack, onMove]);
  useEffect(() => {
    const before = document.activeElement;
    frame.current?.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, []);

  return (
    <section className="hall-counter hall-window" role="dialog" aria-label={title || "Page"}>
      <header>
        <button type="button" className="hall-back" onClick={onBack}>
          ‹ {back}
        </button>
        <h2>{title}</h2>
        <button type="button" className="hall-close" aria-label="Close and return to the street" onClick={onClose}>
          ✕
        </button>
      </header>
      {loaded ? null : <p className="hall-note" role="status">Opening…</p>}
      <iframe ref={frame} name={WINDOW} src={src} title={title || "Page"} data-loaded={loaded || undefined} onLoad={() => setLoaded(true)} />
    </section>
  );
}
