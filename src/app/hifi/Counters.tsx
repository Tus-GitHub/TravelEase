"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import NextLink from "next/link";
import { type ComponentProps, type MouseEvent, Suspense, useEffect, useRef, useState } from "react";

import BookingStatusBadge from "@/components/booking/BookingStatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useSiteContact } from "@/context/SiteContactContext";
import { findCities, packagesFor } from "@/lib/hifi/guide.mjs";
import { whereTo } from "@/lib/hifi/stay.mjs";
import type { TravelPackage } from "@/types";
import type { CityCard, CounterName, HallData } from "./types";

/** These open in the window over the street, which fetches the page itself. */
const Link = (props: ComponentProps<typeof NextLink>) => <NextLink prefetch={false} {...props} />;

// The real booking and contact forms, fetched only when their counter is first opened.
const loading = () => <p className="hall-note" role="status">Opening the counter…</p>;
const PackageBuilder = dynamic(() => import("@/components/sections/PackageBuilder"), { loading });
const ContactForm = dynamic(() => import("@/components/pages/ContactForm"), { loading });

export const TITLES: Record<CounterName, string> = {
  cities: "Cities",
  city: "Places to see",
  packages: "Packages",
  weekend: "Weekend trips",
  vehicles: "Our vehicles",
  plan: "Plan my trip",
  bookings: "My trips",
  help: "Help",
};

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

interface CounterProps {
  name: CounterName;
  data: HallData;
  /** Where the visitor is, or null on the street. */
  city: CityCard | null;
  /** The road whose sign was clicked. */
  road: string;
  /** Which of the city's places is shown. */
  spot: number;
  onSpot: (spot: number) => void;
  onOpen: (name: CounterName) => void;
  onVisit: (city: string) => void;
  onClose: () => void;
  /** Opens a page of the site in the window over the street. */
  onPage: (href: string) => void;
  /** That window is open on top of this counter. */
  under: boolean;
}

/** One counter, over the street. It keeps the keyboard inside and closes with Esc. */
export default function Counter({ name, data, city, road, spot, onSpot, onOpen, onVisit, onClose, onPage, under }: CounterProps) {
  const title = city && name === "city" ? city.name : city && name === "packages" ? `Packages for ${city.name}` : city && name === "plan" ? `Plan a trip to ${city.name}` : TITLES[name];
  const panel = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement;
    panel.current?.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [name]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const element = panel.current;
      // A list, calendar or dialog of the site that is open on top takes its keys first.
      if (!element || under || e.defaultPrevented || document.querySelector("dialog[open], .control-popover")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab") {
        const stops = [...element.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, summary")].filter(
          (stop) => !stop.matches(":disabled") && stop.offsetParent,
        );
        const at = stops.indexOf(document.activeElement as HTMLElement);
        const to = e.shiftKey ? (at <= 0 ? stops.length - 1 : -1) : at === stops.length - 1 ? 0 : -1;
        if (to >= 0) {
          e.preventDefault();
          stops[to]?.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onClose, under]);
  /** Links to the site's pages open over the street. This also covers those inside the booking and contact forms. */
  function follow(e: MouseEvent<HTMLElement>) {
    const link = e.target instanceof Element ? e.target.closest("a") : null;
    if (!link?.href || (link.target && link.target !== "_self") || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const { kind, at } = whereTo(link.href, window.location.origin);
    if (kind !== "page") return;
    e.preventDefault();
    onPage(at);
  }

  return (
    <section className="hall-counter" data-counter={name} ref={panel} role="dialog" aria-label={title} tabIndex={-1} inert={under} onClickCapture={follow}>
      <header>
        <h2>{title}</h2>
        <button type="button" className="hall-close" aria-label="Close" onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="hall-body dark" ref={body}>
        {name === "cities" ? <Cities key={road} data={data} road={road} here={city} onVisit={onVisit} /> : null}
        {name === "city" && city ? <City data={data} city={city} spot={spot} onSpot={onSpot} onOpen={onOpen} /> : null}
        {name === "packages" ? city ? <CityPackages data={data} city={city} onOpen={onOpen} /> : <Packages data={data} /> : null}
        {name === "weekend" ? <Weekend data={data} /> : null}
        {name === "vehicles" ? <Vehicles data={data} /> : null}
        {name === "plan" ? <Plan key={city?.key} data={data} city={city} spot={spot} /> : null}
        {name === "bookings" ? <Trips /> : null}
        {name === "help" ? <Help /> : null}
      </div>
    </section>
  );
}

/** Photographs come from several places (and admins paste links), so a plain lazy image is used. */
function Photo({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img className="hall-photo" src={src} alt="" loading="lazy" decoding="async" /> : <span className="hall-photo" aria-hidden="true" />;
}

/** The list of cities shows many at once, so our own photographs come in a small size. */
function Thumb({ src }: { src: string }) {
  return src.startsWith("/") ? <Image className="hall-photo" src={src} alt="" width={256} height={171} sizes="170px" /> : <Photo src={src} />;
}

function PackageRow({ p }: { p: TravelPackage }) {
  return (
    <li>
      <Photo src={p.imageUrl} />
      <div>
        <h3>{p.name}</h3>
        <p>
          {p.region} · {p.duration}
          {p.durationMaxDays && p.durationMaxDays > p.duration ? `–${p.durationMaxDays}` : ""} {p.duration === 1 && !p.durationMaxDays ? "day" : "days"} · up to {p.maxPersons} people
        </p>
        <p className="hall-price">
          {p.isGuided ? "From " : ""}
          {rupees(p.pricePerPerson)} <small>per vehicle</small>
        </p>
        <div className="hall-row">
          {p.isBookable === false ? (
            <span className="hall-note">Unavailable just now</span>
          ) : (
            <Link className="hall-go" href={`/packages/${p.id}${p.isGuided ? "#build-trip" : "#book-package"}`}>
              {p.isGuided ? "Build this trip" : "Book"}
            </Link>
          )}
          <Link className="hall-ghost" href={`/packages/${p.id}`}>
            Details
          </Link>
        </div>
      </div>
    </li>
  );
}

/** Every city: those with a view of their own can be walked into, the rest can be planned for. */
function Cities({ data, road, here, onVisit }: { data: HallData; road: string; here: CityCard | null; onVisit: (city: string) => void }) {
  const [text, setText] = useState("");
  const [region, setRegion] = useState(() => data.roads.find((r) => r.id === road)?.name ?? "");
  const [all, setAll] = useState(false);
  const names = [...new Set([...data.roads.map((r) => r.name), ...data.cities.map((c) => c.regionName)])].filter((name) => data.cities.some((c) => c.regionName === name));
  const search = text.trim();
  // A search looks everywhere, whichever region is chosen.
  const found = findCities(search || !region ? data.cities : data.cities.filter((c) => c.regionName === region), search);
  const walkable = found.filter((c) => c.road);
  const others = found.filter((c) => !c.road);
  const shownOthers = search || region || all ? others : [];
  return (
    <>
      <input className="hall-input" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search a city, state or place" aria-label="Search cities" />
      <div className="hall-chips" role="group" aria-label="Region">
        {["", ...names].map((name) => (
          <button type="button" key={name || "all"} aria-pressed={!search && region === name} onClick={() => { setRegion(name); setText(""); }}>
            {name || "All"}
          </button>
        ))}
      </div>
      {data.failed.cities ? <p className="hall-note" role="alert">Cities did not load. Reload the page to try again.</p> : null}
      {walkable.length ? <h3 className="hall-sub">Walk into</h3> : null}
      <ul className="hall-tiles">
        {walkable.map((c) => (
          <li key={c.key}>
            <button type="button" disabled={c.key === here?.key} onClick={() => onVisit(c.key)}>
              <Thumb src={c.spots[0]?.image ?? ""} />
              <strong>{c.name}</strong>
              <small>{c.key === here?.key ? "You are here" : c.state === c.name ? c.regionName : c.state}</small>
            </button>
          </li>
        ))}
      </ul>
      {shownOthers.length ? <h3 className="hall-sub">More cities to plan for</h3> : null}
      <ul className="hall-lines">
        {shownOthers.map((c) => (
          <li key={c.key}>
            <span>
              <strong>{c.name}</strong>
              <small>{c.spots.map((s) => s.name).join(", ")}</small>
            </span>
            {c.routed ? (
              <Link className="hall-ghost" href={planLink(c)} aria-label={`Plan a trip to ${c.name}`}>
                Plan a trip
              </Link>
            ) : (
              <AskUs city={c.name} />
            )}
          </li>
        ))}
      </ul>
      {!search && !region && !all && others.length ? (
        <button type="button" className="hall-ghost" onClick={() => setAll(true)}>
          Show {others.length} more cities
        </button>
      ) : null}
      {!found.length && !data.failed.cities ? <p className="hall-note">{search ? "No city or place matches that. Our team can still plan it: ask under Help." : "Cities will be listed here."}</p> : null}
    </>
  );
}
/** A WhatsApp chat with the words filled in, or "" when the site has no number. */
function useWhatsapp(text: string) {
  const digits = useSiteContact().phone.replace(/\D/g, "");
  const number = digits.length === 10 ? `91${digits}` : digits;
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : "";
}
function AskUs({ city }: { city: string }) {
  const chat = useWhatsapp(`Hi Jagdamba Travellers, I'd like to plan a trip to ${city}.`);
  return chat ? (
    <a className="hall-ghost" href={chat} target="_blank" rel="noopener noreferrer" aria-label={`Ask us about ${city} on WhatsApp`}>
      Ask us
    </a>
  ) : null;
}
const planLink = (city: CityCard) => `/booking?mode=custom&region=${encodeURIComponent(city.regionId)}&spot=${encodeURIComponent(city.spots[0]?.id ?? "")}`;

function City({ data, city, spot, onSpot, onOpen }: { data: HallData; city: CityCard; spot: number; onSpot: (spot: number) => void; onOpen: (name: CounterName) => void }) {
  const shown = city.spots[spot] ?? city.spots[0];
  const { here, nearby } = packagesFor(city, data.packages);
  if (!shown) return <p className="hall-note">Places to see will be listed here.</p>;
  return (
    <>
      <figure className="hall-figure">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown.image ? <img src={shown.image} alt={`${shown.name}, ${city.name}`} /> : null}
        <figcaption>
          <strong>{shown.name}</strong>
          {shown.credit ? <Link href={shown.credit}>Photo credit</Link> : null}
        </figcaption>
      </figure>
      {shown.description ? <p className="hall-note">{shown.description}</p> : null}
      <ul className="hall-tiles">
        {city.spots.map((s, i) => (
          <li key={s.id}>
            <button type="button" aria-pressed={s.id === shown.id} onClick={() => onSpot(i)}>
              <Photo src={s.image} />
              <strong>{s.name}</strong>
              <small>{s.tag || "Place to see"}</small>
            </button>
          </li>
        ))}
      </ul>
      <div className="hall-row">
        <button type="button" className="hall-go" onClick={() => onOpen("plan")}>
          Plan a trip here
        </button>
        <button type="button" className="hall-ghost" onClick={() => onOpen("packages")}>
          {here.length ? `Packages that come here (${here.length})` : `Packages in the ${city.regionName} (${nearby.length})`}
        </button>
      </div>
    </>
  );
}

function CityPackages({ data, city, onOpen }: { data: HallData; city: CityCard; onOpen: (name: CounterName) => void }) {
  const { here, nearby } = packagesFor(city, data.packages);
  return (
    <>
      {data.failed.packages ? <p className="hall-note" role="alert">Packages did not load. Reload the page to try again.</p> : null}
      {!here.length && !data.failed.packages ? <p className="hall-note">No ready-made package stops in {city.name} yet. You can plan your own trip here.</p> : null}
      <ul className="hall-list">
        {here.map((p) => (
          <PackageRow key={p.id} p={p} />
        ))}
      </ul>
      {nearby.length ? <h3 className="hall-sub">More in the {city.regionName}</h3> : null}
      <ul className="hall-list">
        {nearby.map((p) => (
          <PackageRow key={p.id} p={p} />
        ))}
      </ul>
      <div className="hall-row">
        <button type="button" className="hall-go" onClick={() => onOpen("plan")}>
          Plan a trip here
        </button>
        <Link className="hall-ghost" href="/packages">
          All packages
        </Link>
      </div>
    </>
  );
}

function Packages({ data }: { data: HallData }) {
  const [text, setText] = useState("");
  const search = text.trim().toLowerCase();
  const shown = data.packages.filter((p) => `${p.name} ${p.region} ${p.destinations.join(" ")}`.toLowerCase().includes(search));
  return (
    <>
      {data.packages.length > 3 ? (
        <input className="hall-input" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search a place or a package" aria-label="Search packages" />
      ) : null}
      {data.failed.packages ? <p className="hall-note" role="alert">Packages did not load. Reload the page to try again.</p> : null}
      <ul className="hall-list">
        {shown.map((p) => (
          <PackageRow key={p.id} p={p} />
        ))}
      </ul>
      {!shown.length && !data.failed.packages ? <p className="hall-note">{search ? "No package matches that yet." : "New packages are being planned."}</p> : null}
      <div className="hall-row">
        <Link className="hall-ghost" href="/packages">
          All packages
        </Link>
      </div>
    </>
  );
}

function Weekend({ data }: { data: HallData }) {
  return (
    <>
      <p className="hall-note">Friday departures you join as a group. The price is per traveller and includes tax.</p>
      {data.failed.trips ? <p className="hall-note" role="alert">Weekend trips did not load. Reload the page to try again.</p> : null}
      <ul className="hall-list">
        {data.trips.map((t) => (
          <li key={t.slug}>
            <Photo src={t.image} />
            <div>
              <h3>{t.title}</h3>
              <p>
                {t.when} · from {t.from} · {t.seats} {t.seats === 1 ? "seat" : "seats"} left
              </p>
              <p className="hall-price">
                {rupees(t.price)} <small>per traveller</small>
              </p>
              <div className="hall-row">
                <Link className="hall-go" href={`/weekend-trips/${t.slug}`}>
                  {t.bookable ? "View and reserve" : "View trip"}
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!data.trips.length && !data.failed.trips ? <p className="hall-note">No departures are open just now. New Friday trips appear here.</p> : null}
      <div className="hall-row">
        <Link className="hall-ghost" href="/weekend-trips">
          Search all weekend trips
        </Link>
      </div>
    </>
  );
}

function Vehicles({ data }: { data: HallData }) {
  return (
    <>
      {data.failed.vehicles ? <p className="hall-note" role="alert">Vehicles did not load. Reload the page to try again.</p> : null}
      <ul className="hall-list">
        {data.vehicles.map((v) => (
          <li key={v.id}>
            <Photo src={v.image} />
            <div>
              <h3>{v.name}</h3>
              <p>
                {v.type} · {v.seats} seats{v.available ? "" : " · not available just now"}
              </p>
              <p className="hall-price">
                {rupees(v.pricePerDay)} <small>a day</small>
              </p>
              <div className="hall-row">
                {v.available ? (
                  <Link className="hall-go" href={`/booking?vehicle=${v.id}&mode=custom`}>
                    Travel with this
                  </Link>
                ) : null}
                <Link className="hall-ghost" href={`/vehicles/${v.id}`}>
                  Details
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!data.vehicles.length && !data.failed.vehicles ? <p className="hall-note">Our vehicles will be listed here.</p> : null}
      <div className="hall-row">
        <Link className="hall-ghost" href="/vehicles">
          Compare all vehicles
        </Link>
      </div>
    </>
  );
}

function Plan({ data, city, spot }: { data: HallData; city: CityCard | null; spot: number }) {
  return (
    <div className="hall-plan">
      {city && !city.routed ? (
        <div className="hall-ask">
          <p className="hall-note">None of our suggested routes stops in {city.name} yet. We can plan it with you, or start from another route below.</p>
          <AskUs city={city.name} />
        </div>
      ) : null}
      <Suspense fallback={loading()}>
        <PackageBuilder compact showTransfer initialMode="custom" initialRegionId={city?.regionId} initialSpotId={city?.routed ? (city.spots[spot] ?? city.spots[0])?.id : undefined} packages={data.packages} regions={data.regions} vehicleRates={data.vehicleRates} />
      </Suspense>
    </div>
  );
}

interface Booked {
  id: string;
  reference: string;
  status: string;
  startDateTime: string;
  totalAmount: number;
}

function Trips() {
  const { user, isLoading } = useAuth();
  const [bookings, setBookings] = useState<Booked[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!user) return;
    const stop = new AbortController();
    fetch("/api/bookings", { cache: "no-store", signal: stop.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        setBookings((await response.json()).bookings);
      })
      .catch(() => !stop.signal.aborted && setFailed(true));
    return () => stop.abort();
  }, [user]);

  if (isLoading) return <p className="hall-note" role="status">Checking your sign-in…</p>;
  if (!user)
    return (
      <>
        <p className="hall-note">Sign in to see your bookings, saved plans and replies from our team.</p>
        <div className="hall-row">
          <Link className="hall-go" href="/login?redirect=/hifi">
            Sign in
          </Link>
          <Link className="hall-ghost" href="/signup?redirect=/hifi">
            Create an account
          </Link>
        </div>
      </>
    );

  const day = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
  return (
    <>
      <p className="hall-note">Signed in as {user.name}.</p>
      {failed ? <p className="hall-note" role="alert">Your bookings did not load. Open the full list below.</p> : null}
      {!failed && !bookings ? <p className="hall-note" role="status">Fetching your bookings…</p> : null}
      {bookings && !bookings.length ? <p className="hall-note">No bookings yet. Plan your first trip from the street.</p> : null}
      <ul className="hall-list plain">
        {bookings?.slice(0, 6).map((b) => (
          <li key={b.id}>
            <Link href={`/profile/bookings/${b.id}`}>
              <span>
                <strong>{b.reference}</strong>
                <small>{day.format(new Date(b.startDateTime))}</small>
              </span>
              <BookingStatusBadge status={b.status} />
              <span className="hall-price">{rupees(b.totalAmount)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="hall-row">
        <Link className="hall-go" href="/profile/bookings">
          All bookings
        </Link>
        <Link className="hall-ghost" href="/profile/saved">
          Saved plans
        </Link>
        <Link className="hall-ghost" href="/profile/support">
          Support messages
        </Link>
        <Link className="hall-ghost" href="/profile">
          My account
        </Link>
        {user.role === "driver" ? (
          <Link className="hall-ghost" href="/drive">
            Driver screen
          </Link>
        ) : null}
        {user.role === "admin" ? (
          <Link className="hall-ghost" href="/admin">
            Admin panel
          </Link>
        ) : null}
      </div>
    </>
  );
}

function Help() {
  const contact = useSiteContact();
  const whatsapp = useWhatsapp("Hi Jagdamba Travellers, I'd like help planning a trip.");
  return (
    <>
      <div className="hall-row">
        <a className="hall-go" href={`tel:${contact.phone.replace(/\s/g, "")}`}>
          Call {contact.phone}
        </a>
        {whatsapp ? (
          <a className="hall-ghost" href={whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        ) : null}
        <a className="hall-ghost" href={`mailto:${contact.email}`}>
          Email
        </a>
      </div>
      <div className="hall-plan hall-contact">
        <ContactForm />
      </div>
      <nav className="hall-links" aria-label="More about us">
        {[
          ["/about", "About us"],
          ["/help", "Help centre"],
          ["/hotels", "Hotels"],
          ["/install", "Add to home screen"],
          ["/policy/cancellation", "Cancellation policy"],
          ["/terms", "Terms"],
          ["/privacy", "Privacy"],
        ].map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
