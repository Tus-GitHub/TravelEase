import type { Region, TravelPackage } from "@/types";

export type CounterName = "cities" | "city" | "packages" | "weekend" | "vehicles" | "plan" | "bookings" | "help";

/** A city of the catalogue. `road` is set when it has a view of its own on the walk-in street. */
export interface CityCard {
  key: string;
  name: string;
  state: string;
  regionId: string;
  regionName: string;
  road: string;
  /** One of the suggested routes passes through, so the planner has something to start from. */
  routed: boolean;
  spots: { id: string; name: string; tag: string; description: string; image: string; credit: string }[];
}
/** What the view needs of a road (lib/hifi/plan.mjs: ROADS). */
export interface RoadCard {
  id: string;
  name: string;
  line: string;
  cities: { key: string; name: string; spots: { name: string; tag: string; image: string }[]; packages: { line: string; image: string } }[];
}

export interface HallData {
  cities: CityCard[];
  roads: RoadCard[];
  packages: TravelPackage[];
  trips: { slug: string; title: string; when: string; from: string; seats: number; price: number; image: string; bookable: boolean }[];
  vehicles: { id: number; name: string; type: string; seats: number; pricePerDay: number; image: string; available: boolean }[];
  regions: Region[];
  vehicleRates: { label: string; minPricePerDay: number; maxSeats: number }[];
  failed: { packages: boolean; trips: boolean; vehicles: boolean; cities: boolean };
  /** What the signs and the departures board say. */
  news: {
    lines: Record<"packages" | "weekend" | "vehicles" | "plan", string>;
    photos: Record<"packages" | "weekend" | "vehicles" | "plan", string>;
    rows: [string, string, string][];
  };
}
