"use client";
import Select from "@/components/controls/Select";


import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import Card from "@/components/common/Card";
import Grid from "@/components/common/Grid";
import PackageCard from "@/components/cards/PackageCard";
import type { TravelPackage } from "@/types";

type Sort = "recommended" | "price-asc" | "price-desc" | "duration-asc";

const controlBase =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg transition-[border-color,box-shadow] duration-200 hover:border-faint focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/60";

/** Spring used for the card shuffle when filters / sort change. */
const shuffle = { type: "spring", stiffness: 260, damping: 28, mass: 0.9 } as const;

export default function PackagesBrowser({ packages }: { packages: TravelPackage[] }) {
  const regions = useMemo(
    () => Array.from(new Set(packages.map((p) => p.region))).sort(),
    [packages],
  );

  const [region, setRegion] = useState("");
  const [sort, setSort] = useState<Sort>("recommended");

  const results = useMemo(() => {
    const list = packages.filter((p) => !region || p.region === region);
    return list.sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.pricePerPerson - b.pricePerPerson;
        case "price-desc":
          return b.pricePerPerson - a.pricePerPerson;
        case "duration-asc":
          return a.duration - b.duration;
        default:
          return b.rating - a.rating;
      }
    });
  }, [packages, region, sort]);

  return (
    // "user": springs collapse to instant changes under prefers-reduced-motion.
    <MotionConfig reducedMotion="user">
      <Card padded hover={false} className="mb-8">
        <LayoutGroup id="package-regions">
          <div className="flex flex-wrap gap-2">
            <Chip active={!region} onClick={() => setRegion("")}>
              All regions
            </Chip>
            {regions.map((r) => (
              <Chip key={r} active={region === r} onClick={() => setRegion(r)}>
                {r}
              </Chip>
            ))}
          </div>
        </LayoutGroup>
        <div className="mt-4 sm:max-w-xs">
          <Select
            className={controlBase}
            value={sort}
            aria-label="Sort packages"
            onChange={(e) => setSort(e.target.value as Sort)}
          >
            <option value="recommended">Sort: Recommended</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="duration-asc">Shortest trip</option>
          </Select>
        </div>
      </Card>

      <p className="mb-5 text-sm text-muted">
        <motion.span key={results.length} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="inline-block font-semibold text-fg">
          {results.length}
        </motion.span>{" "}
        {results.length === 1 ? "package" : "packages"}
      </p>

      {results.length > 0 ? (
        <Grid cols={{ base: 1, sm: 2, lg: 3 }}>
          {/* Cards glide to their new slots; leavers shrink away, arrivals rise in. */}
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                className="h-full"
                initial={{ opacity: 0, y: 40, scale: 0.92, rotateX: -18 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0, transition: { ...shuffle, delay: Math.min(i, 8) * 0.04 } }}
                exit={{ opacity: 0, scale: 0.85, y: -10, transition: { duration: 0.22 } }}
                transition={shuffle}
                style={{ transformPerspective: 900 }}
              >
                <PackageCard pkg={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </Grid>
      ) : (
        <Card padded hover={false} className="text-center">
          <p className="text-sm text-muted">No packages in this region yet.</p>
        </Card>
      )}
    </MotionConfig>
  );
}

function Chip({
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
      className={`relative rounded-full border px-3.5 py-1.5 text-xs font-medium transition-[transform,color,border-color] duration-150 active:scale-95 motion-reduce:active:scale-100 ${
        active
          ? "border-primary-600 text-white"
          : "border-line bg-surface text-muted hover:border-faint"
      }`}
    >
      {/* The active fill slides between chips. */}
      {active && (
        <motion.span
          layoutId="region-chip"
          className="absolute inset-0 -z-0 rounded-full bg-primary-600"
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}
