"use client";
import Select from "@/components/controls/Select";


import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Card from "@/components/common/Card";
import Grid from "@/components/common/Grid";
import Button from "@/components/common/Button";
import Icon from "@/components/common/Icon";
import VehicleCard from "@/components/cards/VehicleCard";
import type { Vehicle } from "@/types";

interface VehiclesBrowserProps {
  vehicles: Vehicle[];
  /** Active vehicle types — `slug` matches the URL `?category=` / `?type=` param. */
  types: { slug: string; title: string }[];
}

const SEAT_OPTIONS = [
  { label: "Any seats", value: 0 },
  { label: "4+ seats", value: 4 },
  { label: "7+ seats", value: 7 },
  { label: "20+ seats", value: 20 },
  { label: "40+ seats", value: 40 },
];

const PRICE_OPTIONS = [
  { label: "Any price", value: 0 },
  { label: "Under ₹5,000 / day", value: 5000 },
  { label: "Under ₹7,500 / day", value: 7500 },
  { label: "Under ₹10,000 / day", value: 10000 },
  { label: "Under ₹15,000 / day", value: 15000 },
];

type Sort = "recommended" | "price-asc" | "price-desc" | "seats-desc";

const controlBase =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg transition-[border-color,box-shadow] duration-200 hover:border-faint focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/60";

export default function VehiclesBrowser({ vehicles, types }: VehiclesBrowserProps) {
  const params = useSearchParams();
  const categoryParam = params.get("category") ?? params.get("type") ?? "";
  const pickup = params.get("pickup");
  const drop = params.get("drop");
  const date = params.get("date");

  const VEHICLE_TYPES = types.map((t) => t.title);
  const CATEGORY_TO_TYPE: Record<string, string> = Object.fromEntries(
    types.map((t) => [t.slug, t.title]),
  );

  const [type, setType] = useState(CATEGORY_TO_TYPE[categoryParam] ?? "");
  const [query, setQuery] = useState("");
  const [minSeats, setMinSeats] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("recommended");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = vehicles.filter((v) => {
      if (type && v.type !== type) return false;
      if (minSeats && v.seatingCapacity < minSeats) return false;
      if (maxPrice && v.pricePerDay > maxPrice) return false;
      if (availableOnly && !v.isAvailable) return false;
      if (q && !`${v.name} ${v.type}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return list.sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.pricePerDay - b.pricePerDay;
        case "price-desc":
          return b.pricePerDay - a.pricePerDay;
        case "seats-desc":
          return b.seatingCapacity - a.seatingCapacity;
        default:
          return b.rating - a.rating;
      }
    });
  }, [vehicles, type, query, minSeats, maxPrice, availableOnly, sort]);

  const isFiltered = Boolean(type || query || minSeats || maxPrice || availableOnly);
  const clearAll = () => {
    setType("");
    setQuery("");
    setMinSeats(0);
    setMaxPrice(0);
    setAvailableOnly(false);
    setSort("recommended");
  };

  return (
    <div>
      {(pickup || drop || date) && (
        <p className="mb-6 rounded-xl bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:bg-primary-950/40 dark:text-primary-200">
          Showing our fleet
          {pickup && (
            <>
              {" "}
              for <span className="font-semibold">{pickup}</span>
            </>
          )}
          {drop && (
            <>
              {" "}
              → <span className="font-semibold">{drop}</span>
            </>
          )}
          {date && (
            <>
              {" "}
              on <span className="font-semibold">{date}</span>
            </>
          )}
          . Live availability and trip pricing arrive with booking.
        </p>
      )}

      <Card padded hover={false} className="mb-8">
        <div className="flex flex-wrap gap-2">
          <TypeChip active={!type} onClick={() => setType("")}>
            All vehicles
          </TypeChip>
          {VEHICLE_TYPES.map((t) => (
            <TypeChip key={t} active={type === t} onClick={() => setType(t)}>
              {t}
            </TypeChip>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative block">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
            />
            <input
              type="text"
              value={query}
              placeholder="Search by name"
              aria-label="Search vehicles by name"
              onChange={(e) => setQuery(e.target.value)}
              className={`${controlBase} pl-10`}
            />
          </label>
          <Select
            className={controlBase}
            value={minSeats}
            aria-label="Minimum seats"
            onChange={(e) => setMinSeats(Number(e.target.value))}
          >
            {SEAT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Select
            className={controlBase}
            value={maxPrice}
            aria-label="Maximum daily price"
            onChange={(e) => setMaxPrice(Number(e.target.value))}
          >
            {PRICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Select
            className={controlBase}
            value={sort}
            aria-label="Sort vehicles"
            onChange={(e) => setSort(e.target.value as Sort)}
          >
            <option value="recommended">Sort: Recommended</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="seats-desc">Most seats</option>
          </Select>
        </div>

        <label className="mt-3 flex w-fit items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="h-4 w-4 rounded border-line accent-primary-600"
          />
          Available only
        </label>
      </Card>

      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          <span className="font-semibold text-fg">{results.length}</span>{" "}
          {results.length === 1 ? "vehicle" : "vehicles"}
        </p>
        {isFiltered && (
          <button data-ui-action=""
            type="button"
            onClick={clearAll}
            className="hover-underline text-sm font-medium text-primary-700 dark:text-primary-300"
          >
            Clear filters
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <MotionConfig reducedMotion="user">
          <Grid cols={{ base: 1, sm: 2, lg: 3 }}>
            {/* Filtering re-deals the fleet: cards glide to new slots, leavers shrink away. */}
            <AnimatePresence mode="popLayout" initial={false}>
              {results.map((v, i) => (
                <motion.div
                  key={v.id}
                  layout
                  className="h-full"
                  initial={{ opacity: 0, x: i % 2 ? 60 : -60, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1, transition: { type: "spring", stiffness: 240, damping: 26, delay: Math.min(i, 8) * 0.04 } }}
                  exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 260, damping: 28 }}
                >
                  <VehicleCard vehicle={v} />
                </motion.div>
              ))}
            </AnimatePresence>
          </Grid>
        </MotionConfig>
      ) : (
        <Card padded hover={false} className="text-center">
          <p className="text-sm text-muted">No vehicles match these filters.</p>
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={clearAll}>
              Clear filters
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function TypeChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button data-ui-action=""
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-[transform,color,background-color,border-color] duration-150 active:scale-95 motion-reduce:active:scale-100 ${
        active
          ? "border-primary-600 bg-primary-600 text-white"
          : "border-line bg-surface text-muted hover:border-faint"
      }`}
    >
      {children}
    </button>
  );
}
