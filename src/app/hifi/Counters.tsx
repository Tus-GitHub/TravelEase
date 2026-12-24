"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";

import BookingStatusBadge from "@/components/booking/BookingStatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useSiteContact } from "@/context/SiteContactContext";
import type { CounterName, HallData } from "./types";

// The real booking and contact forms, fetched only when their counter is first opened.
const loading = () => <p className="hall-note" role="status">Opening the counter…</p>;
const PackageBuilder = dynamic(() => import("@/components/sections/PackageBuilder"), { loading });
const ContactForm = dynamic(() => import("@/components/pages/ContactForm"), { loading });

export const TITLES: Record<CounterName, string> = {
  packages: "Packages",
  weekend: "Weekend trips",
  vehicles: "Our vehicles",
  plan: "Plan my trip",
  bookings: "My trips",
  help: "Help",
};

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** One counter, over the street. It keeps the keyboard inside and closes with Esc. */
export default function Counter({ name, data, onClose }: { name: CounterName; data: HallData; onClose: () => void }) {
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
      if (!element || e.defaultPrevented || document.querySelector("dialog[open], .control-popover")) return;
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
  }, [onClose]);

  return (
    <section className="hall-counter" data-counter={name} ref={panel} role="dialog" aria-label={TITLES[name]} tabIndex={-1}>
      <header>
        <h2>{TITLES[name]}</h2>
        <button type="button" className="hall-close" aria-label="Close and go back to the street" onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="hall-body dark" ref={body}>
        {name === "packages" ? <Packages data={data} /> : null}
        {name === "weekend" ? <Weekend data={data} /> : null}
        {name === "vehicles" ? <Vehicles data={data} /> : null}
        {name === "plan" ? <Plan data={data} /> : null}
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
          <li key={p.id}>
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

function Plan({ data }: { data: HallData }) {
  return (
    <div className="hall-plan">
      <Suspense fallback={loading()}>
        <PackageBuilder compact showTransfer initialMode="custom" packages={data.packages} regions={data.regions} vehicleRates={data.vehicleRates} />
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
  const digits = contact.phone.replace(/\D/g, "");
  const whatsapp = digits.length === 10 ? `91${digits}` : digits;
  return (
    <>
      <div className="hall-row">
        <a className="hall-go" href={`tel:${contact.phone.replace(/\s/g, "")}`}>
          Call {contact.phone}
        </a>
        {whatsapp ? (
          <a className="hall-ghost" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi Jagdamba Travellers, I'd like help planning a trip.")}`} target="_blank" rel="noopener noreferrer">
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
