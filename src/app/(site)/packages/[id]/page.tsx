import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Section from "@/components/common/Section";
import Grid from "@/components/common/Grid";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Icon from "@/components/common/Icon";
import StarRating from "@/components/common/StarRating";
import PackageCard from "@/components/cards/PackageCard";
import Magnetic from "@/components/motion/Magnetic";
import Spotlight from "@/components/motion/Spotlight";
import MotionReveal from "@/components/motion/MotionReveal";
import {
  getPublicPackage,
  getPublicVehicle,
  listPublicPackages,
  toCardPackage,
  PACKAGE_IMAGE_FALLBACK,
} from "@/lib/server/catalogue";
import { listReviewsForPackage } from "@/lib/server/reviews";
import ReviewList from "@/components/reviews/ReviewList";
import SavePackageButton from "@/components/packages/SavePackageButton";
import PackagePlanView from "@/components/packages/PackagePlanView";
import GuidedPackagePlanner from "@/components/packages/GuidedPackagePlanner";
import BookingFlow from "@/components/booking/BookingFlow";

export const dynamic = "force-dynamic";

export async function generateMetadata(
  props: {
    params: Promise<{ id: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const pkg = await getPublicPackage(params.id);
  return { title: pkg ? `${pkg.name} — Jagdamba Travellers` : "Package — Jagdamba Travellers" };
}

export default async function PackageDetailPage(
  props: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ vehicle?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const pkg = await getPublicPackage(params.id);
  if (!pkg) notFound();
  if (searchParams.vehicle && !/^[1-9]\d{0,8}$/.test(searchParams.vehicle)) notFound();
  const vehicle = searchParams.vehicle ? await getPublicVehicle(Number(searchParams.vehicle)) : null;
  if (searchParams.vehicle && (!vehicle || vehicle.typeSlug !== pkg.vehicleTypeSlug)) notFound();

  const nights = pkg.stops.reduce((sum, s) => sum + s.nightsHere, 0);
  const [allPkgs, reviews] = await Promise.all([
    listPublicPackages(),
    listReviewsForPackage(pkg.id),
  ]);
  const similar = allPkgs
    .filter((p) => p.regionId === pkg.regionId && p.id !== pkg.id)
    .slice(0, 3)
    .map(toCardPackage);
  const priceLabel = `₹${pkg.pricePerPerson.toLocaleString("en-IN")}`;

  return (
    <Section bg="gray">
      <Link
        href="/packages"
        className="hover-underline inline-flex items-center gap-1.5 text-sm font-medium text-primary-700 dark:text-primary-300"
      >
        <Icon name="arrow-right" className="h-4 w-4 rotate-180" />
        All packages
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="fx-unmask relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface-hover shadow-card">
          <Spotlight className="h-full w-full">
            <Image
              src={pkg.imageUrl ?? PACKAGE_IMAGE_FALLBACK}
              alt={pkg.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="fx-kenburns object-cover"
              priority
            />
          </Spotlight>
          <span className="absolute left-4 top-4 flex flex-wrap gap-2">
            <Badge tone="primary">{pkg.regionName}</Badge>
            {pkg.tag && <Badge tone="success">{pkg.tag}</Badge>}
          </span>
        </div>

        <div className="fx-stagger">
          <h1 className="font-display text-display-sm text-fg">{pkg.name}</h1>
          {vehicle && <p className="mt-3 rounded-xl border border-line bg-surface-muted p-3 text-sm text-fg">Selected vehicle: {vehicle.name}. Availability is checked for your dates at checkout.</p>}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
            {pkg.rating != null && pkg.rating > 0 && (
              <StarRating rating={pkg.rating} showValue />
            )}
            <span className="inline-flex items-center gap-1.5">
              <Icon name="calendar" className="h-4 w-4" /> {pkg.durationDays}{pkg.durationMaxDays&&pkg.durationMaxDays>pkg.durationDays?`–${pkg.durationMaxDays}`:""} days
              {nights > 0 ? ` · ${nights} nights` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="users" className="h-4 w-4" /> up to {pkg.maxPersons} seats
            </span>
          </div>

          <div className="mt-5 flex items-end gap-1">
            <span className="font-display text-3xl font-bold text-primary-900 dark:text-primary-300 ">
              {pkg.isGuided?"From ":""}{priceLabel}
            </span>
            <span className="pb-1 text-sm text-muted">/ vehicle</span>
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted">
            <Icon name="car" className="h-4 w-4 text-primary-600" /> {pkg.vehicleTypeTitle}
          </div>

          {pkg.highlights.length > 0 && (
            <ul className="mt-5 space-y-1.5">
              {pkg.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-muted">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  {h}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-7 flex flex-wrap items-start gap-3">
            <Magnetic>
              <Button
                href={pkg.isGuided ? "#build-trip" : "#book-package"}
                disabled={!pkg.isBookable}
                variant="accent"
                size="lg"
                iconRight="arrow-right"
              >
                {!pkg.isBookable?"Temporarily unavailable":pkg.isGuided?"Build this trip":"Book This Package"}
              </Button>
            </Magnetic>
            <SavePackageButton
              packageId={pkg.id}
              packageName={pkg.name}
              packageSlug={pkg.slug}
            />
            <Button href="/packages" variant="ghost" size="lg">
              Back to packages
            </Button>
          </div>
        </div>
      </div>

      {pkg.isGuided&&pkg.tripContent&&<div className="mt-10"><GuidedPackagePlanner slug={pkg.slug} name={pkg.name} content={pkg.tripContent} destinations={pkg.routeDestinations} basePrice={pkg.basePricePerPerson} vehicleId={vehicle?.id}/></div>}
      {!pkg.isGuided&&pkg.tripContent&&<div className="mt-10"><PackagePlanView content={pkg.tripContent}/></div>}
      {!pkg.tripContent&&pkg.stops.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-bold text-fg">Itinerary</h2>
          <MotionReveal variant="slide" stagger={0.09}><ol className="mt-6 space-y-4 border-l-2 border-line pl-6">
            {pkg.stops.map((s, i) => (
              <li key={s.touristSpotId} data-reveal className="relative">
                <span className="absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-display text-base font-semibold text-fg">{s.name}</span>
                  {s.tag && (
                    <span className="text-xs font-medium text-accent-600">{s.tag}</span>
                  )}
                  <span className="text-xs text-faint">
                    {s.nightsHere > 0
                      ? `${s.nightsHere} night${s.nightsHere > 1 ? "s" : ""}`
                      : "day visit"}
                  </span>
                </div>
                {s.description && (
                  <p className="mt-1 text-sm text-muted">{s.description}</p>
                )}
              </li>
            ))}
          </ol></MotionReveal>
        </div>
      )}

      {!pkg.tripContent&&<div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
        <p className="text-sm text-muted">Explore hotel options for your stay. Hotel enquiries are separate from this booking.</p>
        <Button href={`/hotels?region=${pkg.regionId}`} variant="outline" size="sm" iconLeft="map-pin">Explore hotels</Button>
      </div>}

      {!pkg.isGuided && pkg.isBookable && (
        <section
          id="book-package"
          aria-label="Book this package"
          className="mt-10 scroll-mt-24 rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8"
        >
          <div className="mb-6 border-b border-line-subtle pb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-600 dark:text-amber-300">
              Reserve your vehicle
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-fg">
              Book this package
            </h2>
            <p className="mt-1 text-sm text-muted">
              Choose your travel dates, pickup details and contact number to confirm your trip.
            </p>
          </div>
          <Suspense fallback={<p className="text-sm text-muted">Loading booking form…</p>}>
            <BookingFlow
              embedded
              initialPackageSlug={pkg.slug}
              initialVehicleId={vehicle ? String(vehicle.id) : undefined}
            />
          </Suspense>
        </section>
      )}

      <ReviewList reviews={reviews} />

      {similar.length > 0 && (
        <div className="mt-14">
          <h2 className="font-display text-xl font-bold text-fg">More in {pkg.regionName}</h2>
          <MotionReveal variant="flip" stagger={0.15} className="mt-6">
            <Grid cols={{ base: 1, sm: 2, lg: 3 }}>
              {similar.map((p) => (
                <div key={p.id} data-reveal className="h-full"><PackageCard pkg={p} /></div>
              ))}
            </Grid>
          </MotionReveal>
        </div>
      )}
    </Section>
  );
}
