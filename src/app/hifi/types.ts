import type { Region, TravelPackage } from "@/types";

export type CounterName = "packages" | "weekend" | "vehicles" | "plan" | "bookings" | "help";

export interface HallData {
  packages: TravelPackage[];
  trips: { slug: string; title: string; when: string; from: string; seats: number; price: number; image: string; bookable: boolean }[];
  vehicles: { id: number; name: string; type: string; seats: number; pricePerDay: number; image: string; available: boolean }[];
  regions: Region[];
  vehicleRates: { label: string; minPricePerDay: number; maxSeats: number }[];
  failed: { packages: boolean; trips: boolean; vehicles: boolean };
  /** What the signs and the departures board say. */
  news: {
    lines: Record<"packages" | "weekend" | "vehicles" | "plan", string>;
    photos: Record<"packages" | "weekend" | "vehicles" | "plan", string>;
    rows: [string, string, string][];
  };
}
