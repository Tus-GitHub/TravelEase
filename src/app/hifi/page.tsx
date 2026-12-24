import type { Metadata, Viewport } from "next";

import { listPublicPackages, listPublicRegions, listPublicVehicles, toBuilderRegion, toCardPackage, type PublicVehicle } from "@/lib/server/catalogue";
import { listPublicTrips } from "@/lib/server/weekend-public";
import { regionPhoto } from "@/lib/region-photo";
import Hall from "./Hall";
import type { HallData } from "./types";
import "./hall.css";

export const metadata: Metadata = {
  title: "Hi-Fi street — Jagdamba Travellers",
  description: "Walk a Jaipur street at first light: travel packages, weekend trips, our vehicles and your own route, all in one place.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1a2547" };
export const dynamic = "force-dynamic";

/** The street still opens if a list cannot be read; that counter then says so. */
async function read<T>(work: Promise<T[]>): Promise<{ rows: T[]; failed: boolean }> {
  try {
    return { rows: await work, failed: false };
  } catch (error) {
    console.error("[hifi]", error);
    return { rows: [], failed: true };
  }
}

const day = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" });
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function vehicleRates(vehicles: PublicVehicle[]) {
  const byType = new Map<string, { label: string; minPricePerDay: number; maxSeats: number }>();
  for (const v of vehicles.filter((item) => item.isAvailable)) {
    const rate = byType.get(v.typeSlug);
    if (!rate) byType.set(v.typeSlug, { label: v.typeTitle, minPricePerDay: v.pricePerDay, maxSeats: v.seatingCapacity });
    else {
      rate.minPricePerDay = Math.min(rate.minPricePerDay, v.pricePerDay);
      rate.maxSeats = Math.max(rate.maxSeats, v.seatingCapacity);
    }
  }
  return Array.from(byType.values()).sort((a, b) => a.minPricePerDay - b.minPricePerDay);
}

export default async function HifiPage() {
  const [packages, trips, vehicles, regions] = await Promise.all([
    read(listPublicPackages()),
    read(listPublicTrips()),
    read(listPublicVehicles()),
    read(listPublicRegions()),
  ]);
  const cards = packages.rows.map(toCardPackage);
  const builderRegions = regions.rows.map(toBuilderRegion);

  const cheapest = cards.length ? Math.min(...cards.map((p) => p.pricePerPerson)) : 0;
  const seats = vehicles.rows.length ? Math.max(...vehicles.rows.map((v) => v.seatingCapacity)) : 0;
  const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

  const data: HallData = {
    packages: cards,
    trips: trips.rows.map((t) => ({
      slug: t.slug,
      title: t.title,
      when: day.format(new Date(t.startsAt)),
      from: t.pickupCity,
      seats: t.availableSeats,
      price: t.pricePerPerson,
      image: t.content.imageUrl ?? "",
      bookable: t.bookable,
    })),
    vehicles: vehicles.rows.map((v) => ({
      id: v.id,
      name: v.name,
      type: v.typeTitle,
      seats: v.seatingCapacity,
      pricePerDay: v.pricePerDay,
      image: v.imageUrl ?? "",
      available: v.isAvailable,
    })),
    regions: builderRegions,
    vehicleRates: vehicleRates(vehicles.rows),
    failed: { packages: packages.failed, trips: trips.failed, vehicles: vehicles.failed },
    news: {
      lines: {
        packages: cards.length ? `${count(cards.length, "package")} from ${rupees(cheapest)}` : "Ready-made getaways",
        weekend: trips.rows.length ? `Next: ${day.format(new Date(trips.rows[0].startsAt))}` : "Friday group departures",
        vehicles: vehicles.rows.length ? `${count(vehicles.rows.length, "vehicle")}, up to ${seats} seats` : "Cars to coaches",
        plan: "Your route, your dates",
      },
      photos: {
        packages: cards[0]?.imageUrl ?? "",
        // With no departure open, another of our destinations stands in.
        weekend: trips.rows[0]?.content.imageUrl ?? cards[1]?.imageUrl ?? "",
        vehicles: vehicles.rows.find((v) => v.imageUrl)?.imageUrl ?? "",
        plan: regions.rows[0] ? regionPhoto(regions.rows[0]) : "",
      },
      rows: [
        ...trips.rows.map((t): [string, string, string] => [t.title, day.format(new Date(t.startsAt)), rupees(t.pricePerPerson)]),
        ...cards.map((p): [string, string, string] => [p.name, count(p.duration, "day"), rupees(p.pricePerPerson)]),
      ].slice(0, 5),
    },
  };

  return <Hall data={data} />;
}
