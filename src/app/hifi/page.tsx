import type { Metadata, Viewport } from "next";

import { listPublicPackages, listPublicRegions, listPublicVehicles, toBuilderRegion, toCardPackage, type PublicVehicle } from "@/lib/server/catalogue";
import { listRouteTemplates } from "@/lib/server/route-templates";
import { listPublicTrips } from "@/lib/server/weekend-public";
import { destinationCities } from "@/lib/destination-explorer";
import { destinationPhotoCredit } from "@/lib/destination-photo";
import { geographyKey } from "@/lib/geography";
import { packagesFor } from "@/lib/hifi/guide.mjs";
import { ROADS } from "@/lib/hifi/plan.mjs";
import { regionPhoto } from "@/lib/region-photo";
import Hall from "./Hall";
import type { CityCard, HallData, RoadCard } from "./types";
import "./hall.css";

export const metadata: Metadata = {
  title: "Hi-Fi street — Jagdamba Travellers",
  description: "Walk a Jaipur street at first light and on to the cities of India: travel packages, weekend trips, our vehicles and your own route, all in one place.",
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
  const [packages, trips, vehicles, regions, routes] = await Promise.all([
    read(listPublicPackages()),
    read(listPublicTrips()),
    read(listPublicVehicles()),
    read(listPublicRegions()),
    read(listRouteTemplates(true)),
  ]);
  const cards = packages.rows.map(toCardPackage);
  const builderRegions = regions.rows.map(toBuilderRegion);

  const cheapest = cards.length ? Math.min(...cards.map((p) => p.pricePerPerson)) : 0;
  const seats = vehicles.rows.length ? Math.max(...vehicles.rows.map((v) => v.seatingCapacity)) : 0;
  const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

  const cities: CityCard[] = destinationCities(builderRegions).map((city) => ({
    key: city.key,
    name: city.name,
    state: city.state,
    regionId: city.region.id,
    regionName: city.region.name,
    road: ROADS.find((road) => road.cities.some((name) => geographyKey(name) === geographyKey(city.name)))?.id ?? "",
    // The same test the planner makes (CustomerRoutePlanner). If the routes did not load, it says so itself.
    routed:
      routes.failed ||
      routes.rows.some((route) => String(route.regionId) === city.region.id && route.places.some((place) => place.cityName === city.name || city.spots.some((spot) => spot.id === String(place.id)))),
    spots: city.spots.map((spot) => ({
      id: spot.id,
      name: spot.name,
      tag: spot.tag,
      description: spot.description,
      image: spot.imageUrl,
      credit: destinationPhotoCredit(spot.imageUrl) ?? "",
    })),
  }));
  const roads: RoadCard[] = ROADS.map((road) => {
    // In the order they are met, leaving out any the catalogue no longer has.
    const along = road.cities.flatMap((name) => {
      const city = cities.find((item) => geographyKey(item.name) === geographyKey(name));
      return city ? [{ name, city }] : [];
    });
    const region = regions.rows.length ? (along[0]?.city.regionName ?? road.region) : road.region;
    const inRegion = cities.filter((city) => city.regionName === region).length;
    const offers = cards.filter((p) => p.region === region).length;
    return {
      id: road.id,
      name: region,
      line: [inRegion ? count(inRegion, "city", "cities") : "", offers ? count(offers, "package") : ""].filter(Boolean).join(" · "),
      cities: along.map(({ name, city }) => {
        const { here, nearby } = packagesFor(city, cards);
        return {
          key: city.key,
          name,
          spots: city.spots.slice(0, 3).map(({ name: title, tag, image }) => ({ name: title, tag, image })),
          packages: {
            line: here.length ? `${count(here.length, "trip")} here from ${rupees(Math.min(...here.map((p) => p.pricePerPerson)))}` : nearby.length ? `${count(nearby.length, "trip")} in the ${region}` : "Plan your own trip",
            // The city itself when no package comes here: another city's sights would mislead.
            image: here[0]?.imageUrl || city.spots[0]?.image || "",
          },
        };
      }),
    };
  });

  const data: HallData = {
    cities,
    roads,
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
    failed: { packages: packages.failed, trips: trips.failed, vehicles: vehicles.failed, cities: regions.failed },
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
