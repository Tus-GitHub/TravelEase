"use client";

import { useRouter } from "next/navigation";
import { type MouseEvent as ReactMouseEvent, useCallback, useEffect, useReducer, useRef, useState } from "react";

import ViewSwitch from "@/components/layout/ViewSwitch";
import { useAuth } from "@/context/AuthContext";
import { useSiteContact } from "@/context/SiteContactContext";
import { labAddress, LAB_HOME, neighbours, readArrival } from "@/lib/hifi/plan.mjs";
import { markBack, OPEN_PAGE, whereTo } from "@/lib/hifi/stay.mjs";
import { ARRIVAL_BLUR } from "./arrival-blur";
import Counter, { TITLES } from "./Counters";
import PageWindow from "./PageWindow";
import type { CounterName, HallData, RoadCard } from "./types";

interface State {
  status: "loading" | "ready" | "flat";
  touch: boolean;
  sound: boolean;
  /** Has the visitor set off yet. */
  moved: boolean;
  leaving: "" | "lab" | "normal";
  /** On the way from one place to another. */
  travelling: boolean;
  /** The key of the city the visitor is in, or "" on the street. */
  city: string;
}
/** Something in the view was clicked. */
interface Picked {
  picked?: CounterName;
  pickedRoad?: string;
  pickedSpot?: number;
}
/** What the page can ask of the view (lib/hifi/hall.mjs). */
interface World {
  ready: Promise<unknown>;
  begin(): void;
  open(counter: CounterName): void;
  close(): void;
  visit(city: string): void;
  leave(where: { to: string }): void;
  comeBack(): void;
  rest(on: boolean): void;
  setSound(on: boolean): void;
  dispose(): void;
}

const first: State = { status: "loading", touch: false, sound: true, moved: false, leaving: "", travelling: false, city: "" };
const PLACES: CounterName[] = ["cities", "packages", "weekend", "vehicles", "plan", "bookings", "help"];

const plainClick = (e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export default function Hall({ data }: { data: HallData }) {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const contact = useSiteContact();
  const [state, tell] = useReducer((before: State, change: Partial<State>) => ({ ...before, ...change }), first);
  const [counter, setCounter] = useState<CounterName | null>(null);
  /** The page of the site shown over the street: where it was opened, and where it is now. */
  const [page, setPage] = useState<{ src: string; at: string } | null>(null);
  const [picture, setPicture] = useState(false);
  /** The road or the place of a city a counter was opened for. */
  const [road, setRoad] = useState("");
  const [spot, setSpot] = useState(0);
  const [notice, setNotice] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const hall = useRef<World | null>(null);
  const lab = useRef<string>(LAB_HOME);
  const came = useRef<ReturnType<typeof readArrival> | null>(null);
  const news = useRef(data.news);
  const roads = useRef(data.roads);

  useEffect(() => {
    let gone = false;
    let rescue = 0;
    // Read once: the address is tidied below, and in development this effect runs twice.
    const arrival = (came.current ??= readArrival(window.location.search));
    lab.current = labAddress(document.referrer, window.location.hostname);
    const asked = whereTo(arrival.page || "/", window.location.origin);
    queueMicrotask(() => {
      if (gone) return;
      setPicture(arrival.picture);
      if (asked.kind === "page") setPage({ src: asked.at, at: asked.at });
    });
    if (arrival.fromLab) {
      // Coming in from TS Labs happens once; a reload or a shared link should not repeat it.
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function go(to: string) {
      if (to !== "lab") {
        router.push(to);
        return;
      }
      window.location.assign(lab.current);
      // If the lab never answers, do not strand anyone in front of a blank page.
      rescue = window.setTimeout(() => {
        hall.current?.comeBack();
        setNotice("TS Labs did not answer. Try again in a moment.");
      }, 12000);
    }
    const stopRescue = () => window.clearTimeout(rescue);
    window.addEventListener("pagehide", stopRescue);
    import("@/lib/hifi/hall.mjs")
      .then(async (module) => {
        if (gone) return;
        const openHall = module.openHall as unknown as (options: object) => Promise<World>;
        const opened = await openHall({
          canvas: canvas.current,
          pad: pad.current,
          arrival,
          still,
          news: news.current,
          roads: roads.current,
          tell: ({ picked, pickedRoad, pickedSpot, ...change }: Partial<State> & Picked) => {
            if (gone) return;
            if (picked) {
              setRoad(pickedRoad ?? "");
              setSpot(pickedSpot ?? 0);
              setCounter(picked);
            }
            tell(change);
          },
          go,
        });
        if (!gone) {
          hall.current = opened;
          // The picture stays up until the signs have their photographs, so one turns into the other.
          await opened.ready;
        }
        if (gone) {
          opened.dispose();
          return;
        }
        tell({ status: "ready" });
        opened.begin();
      })
      .catch((error: unknown) => {
        console.error(error);
        if (!gone) tell({ status: "flat" });
      });
    return () => {
      gone = true;
      stopRescue();
      window.removeEventListener("pagehide", stopRescue);
      hall.current?.dispose();
      hall.current = null;
    };
  }, [router]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const { status, touch, moved, leaving, travelling } = state;
  const city = data.cities.find((item) => item.key === state.city) ?? null;
  const way = city ? (neighbours(data.roads, city.key) as { road: RoadCard; at: number; before: RoadCard["cities"][number] | null; after: RoadCard["cities"][number] | null } | null) : null;

  // The counters work with or without the 3D view; when it is there, the camera follows them.
  useEffect(() => {
    if (status !== "ready") return;
    if (counter) hall.current?.open(counter);
    else hall.current?.close();
  }, [counter, status]);

  const covered = Boolean(page);
  useEffect(() => {
    if (status === "ready") hall.current?.rest(covered);
  }, [covered, status]);

  const close = useCallback(() => setCounter(null), []);
  const openPage = useCallback((at: string) => setPage({ src: at, at }), []);
  /** Back to the counter underneath, or to the street. Signing in or booking may have happened in the window. */
  const closePage = useCallback(() => {
    setPage(null);
    void refreshUser();
  }, [refreshUser]);
  const closeAll = useCallback(() => {
    closePage();
    setCounter(null);
  }, [closePage]);
  const movePage = useCallback(
    (to: string) => {
      const { kind, at } = whereTo(to, window.location.origin);
      if (kind === "page") setPage((now) => (now && now.at !== at ? { ...now, at } : now));
      else if (kind === "staff") window.location.assign(at);
      else closePage();
      if (kind === "plan") setCounter("plan");
    },
    [closePage],
  );
  // The booking form in the planner moves on by itself (goTo in lib/hifi/stay.mjs).
  useEffect(() => {
    function ask(e: Event) {
      e.preventDefault();
      openPage((e as CustomEvent<string>).detail);
    }
    window.addEventListener(OPEN_PAGE, ask);
    return () => window.removeEventListener(OPEN_PAGE, ask);
  }, [openPage]);
  // Back from Google without signing in: nobody needs to be brought back any more.
  useEffect(() => {
    markBack();
    window.addEventListener("pageshow", markBack);
    return () => window.removeEventListener("pageshow", markBack);
  }, []);

  // The Back button of the phone or browser closes what is open before it leaves the street, and a
  // reload opens the same page again.
  const layer = page ? 2 : counter ? 1 : 0;
  const at = page?.at ?? "";
  useEffect(() => {
    if (status === "loading") return;
    const address = at ? `/hifi?page=${encodeURIComponent(at)}` : "/hifi";
    if (layer && !window.history.state?.hallOpen) window.history.pushState({ hallOpen: true }, "", address);
    else if (window.location.pathname + window.location.search !== address && !new URLSearchParams(window.location.search).has("picture")) window.history.replaceState({ hallOpen: Boolean(window.history.state?.hallOpen) }, "", address);
  }, [layer, at, status]);
  useEffect(() => {
    function back() {
      if (window.history.state?.hallOpen) return;
      if (layer === 2) closePage();
      else if (layer === 1) setCounter(null);
    }
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [layer, closePage]);
  function open(name: CounterName) {
    setRoad("");
    setSpot(0);
    if (page) closePage();
    setCounter(counter === name && !page ? null : name);
  }
  /** To a city, or to the crossroads with "". Without the 3D view its panel opens instead. */
  function visit(key: string) {
    if (page) closePage();
    if (status === "ready") {
      setCounter(null);
      hall.current?.visit(key);
    } else {
      tell({ city: key });
      setSpot(0);
      setCounter(key ? "city" : "cities");
    }
  }
  const live = status === "ready" && !leaving && !picture;
  // Without the 3D view the words stay up, or there would be nothing but a blank page behind the buttons.
  const welcome = !counter && !page && !leaving && (status === "flat" || (status === "ready" && !moved && !city));

  function toNormal(e: ReactMouseEvent<HTMLAnchorElement>) {
    if (!plainClick(e) || status !== "ready") return;
    e.preventDefault();
    hall.current?.leave({ to: "/" });
  }
  function toLab(e: ReactMouseEvent<HTMLAnchorElement>) {
    e.currentTarget.href = lab.current;
    if (!plainClick(e) || status !== "ready") return;
    e.preventDefault();
    hall.current?.leave({ to: "lab" });
  }

  return (
    <main
      className="hall"
      data-status={status}
      data-touch={touch || undefined}
      data-open={counter || (page ? "page" : undefined)}
      data-leaving={leaving || undefined}
      data-travelling={travelling || undefined}
      data-city={city ? "" : undefined}
      data-picture={picture || undefined}
    >
      <canvas
        ref={canvas}
        tabIndex={-1}
        aria-label="A Jaipur street at first light, with shops for packages, weekend trips, our vehicles and planning a trip, and a crossroads with a road to each region of India. The buttons below open each of them."
      />
      {/* The picture TS Labs flies into on the way here. The walk starts from exactly this spot. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hall-poster" src="/hall/arrival.webp" alt="" fetchPriority="high" style={ARRIVAL_BLUR ? { backgroundImage: `url(${ARRIVAL_BLUR})` } : undefined} />

      <header className="hall-top">
        <div className="hall-name">
          <h1>Jagdamba Travellers</h1>
          <a href={LAB_HOME} onClick={toLab}>
            ‹ TS Labs
          </a>
        </div>
        <div className="hall-tools">
          <a className="hall-chip call" href={`tel:${contact.phone.replace(/\s/g, "")}`}>
            Call us
          </a>
          <button type="button" className="hall-chip" onClick={() => open("bookings")}>
            {user ? user.name.split(" ")[0] : "Sign in"}
          </button>
          <button type="button" className="hall-chip sound" disabled={!live} aria-pressed={state.sound} onClick={() => hall.current?.setSound(!state.sound)}>
            {state.sound ? "Sound on" : "Sound off"}
          </button>
          <ViewSwitch hifi onNormal={toNormal} />
        </div>
      </header>

      <section className={"hall-welcome" + (welcome ? " on" : "")} inert={!welcome}>
        <h2>
          Less planning. <em>More memories.</em>
        </h2>
        <p>
          {status === "flat"
            ? "The 3D street could not be drawn on this device. Everything still opens from the buttons below."
            : touch
              ? "Tap a shop, or use the buttons below. Cities takes you straight to one. The circle walks and dragging looks around."
              : "Click a shop, or use the buttons below. Scroll or press ↑ to walk down to the crossroads, drag to look around."}
        </p>
        <button type="button" className="hall-go big" onClick={() => open("cities")}>
          See the cities
        </button>
      </section>

      <p className="hall-hint" role="status">
        {notice || (status === "loading" ? "Waking the street…" : "")}
      </p>

      <div className={"hall-here" + (city && status !== "loading" && !counter && !leaving && !travelling ? " on" : "")} role="status">
        {city && way && !travelling ? (
          <>
            <strong>{city.name}</strong>
            <span>
              {city.state === city.name ? "" : `${city.state} · `}
              {way.road.name} road, city {way.at + 1} of {way.road.cities.length}
            </span>
          </>
        ) : null}
      </div>

      {city ? (
        <nav className="hall-ways in-city" aria-label={city.name}>
          <button type="button" aria-pressed={counter === "city"} onClick={() => open("city")}>
            Places to see
          </button>
          <button type="button" aria-pressed={counter === "packages"} onClick={() => open("packages")}>
            Packages
          </button>
          <button type="button" className="main" aria-pressed={counter === "plan"} onClick={() => open("plan")}>
            Plan a trip here
          </button>
          {way?.after ? (
            <button type="button" onClick={() => visit(way.after?.key ?? "")}>
              Next: {way.after.name}
            </button>
          ) : null}
          <button type="button" aria-pressed={counter === "cities"} onClick={() => open("cities")}>
            All cities
          </button>
          <button type="button" onClick={() => visit("")}>
            {status === "ready" ? "Crossroads" : "Back"}
          </button>
        </nav>
      ) : (
        <nav className="hall-ways" aria-label="Places">
          {PLACES.map((place) => (
            <button type="button" key={place} aria-pressed={counter === place} onClick={() => open(place)}>
              {TITLES[place]}
            </button>
          ))}
        </nav>
      )}

      <div className="hall-pad" ref={pad} aria-hidden="true">
        <svg className="hall-ring" viewBox="0 0 128 128">
          <circle cx="64" cy="64" r="63" />
          <path d="M57 17l7-7 7 7M57 111l7 7 7-7M17 57l-7 7 7 7M111 57l7 7-7 7" />
        </svg>
        <svg className="knob" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r="22" />
        </svg>
      </div>

      {counter && !leaving && !travelling ? <Counter name={counter} data={data} city={city} road={road} spot={spot} onSpot={setSpot} onOpen={open} onVisit={visit} onClose={close} onPage={openPage} under={covered} /> : null}
      {page && !leaving ? <PageWindow key={page.src} src={page.src} back={counter ? (city && counter === "city" ? city.name : TITLES[counter]) : "Street"} onBack={closePage} onClose={closeAll} onMove={movePage} /> : null}

      <noscript>
        <div className="hall-flat">
          <h2>The Hi-Fi view needs JavaScript</h2>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="hall-go" href="/">
            Open the normal view
          </a>
        </div>
      </noscript>
    </main>
  );
}
