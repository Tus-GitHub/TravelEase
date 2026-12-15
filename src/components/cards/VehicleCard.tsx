import Image from "next/image";
import Link from "next/link";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Icon from "@/components/common/Icon";
import StarRating from "@/components/common/StarRating";
import Magnetic from "@/components/motion/Magnetic";
import Spotlight from "@/components/motion/Spotlight";
import type { Vehicle } from "@/types";

export interface VehicleCardProps {
  vehicle: Vehicle;
}

/** Sample fleet card with image, specs, price and a Book Now CTA. */
export default function VehicleCard({ vehicle }: VehicleCardProps) {
  return (
    <Card className="fx-shine relative flex h-full flex-col transition-shadow duration-300 group-hover:shadow-[0_20px_50px_-12px_rgba(37,99,235,0.35)] group-hover:ring-1 group-hover:ring-primary-400/40">
      <Link
        href={`/vehicles/${vehicle.id}`}
        className="relative block aspect-[8/5] w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.12),rgba(7,10,18,0.98))]"
      >
        <Spotlight className="h-full w-full">
          <Image
            src={vehicle.imageUrl}
            alt={vehicle.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain transition-transform duration-700 ease-out group-hover:-translate-x-2 group-hover:scale-[1.07]"
          />
          {/* Headlight bloom that switches on as the card is hovered. */}
          <div className="pointer-events-none absolute inset-y-[30%] left-[6%] w-1/3 rounded-full bg-[radial-gradient(ellipse_at_left,rgba(253,230,138,0.45),transparent_70%)] opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-100" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </Spotlight>
        <span className="absolute left-3 top-3">
          <Badge tone="primary">{vehicle.type}</Badge>
        </span>
        <span className="absolute right-3 top-3">
          <Badge tone={vehicle.isAvailable ? "success" : "neutral"}>
            {vehicle.isAvailable ? "Available" : "Unavailable"}
          </Badge>
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold capitalize text-fg">
            <Link href={`/vehicles/${vehicle.id}`} className="hover:text-amber-400 transition-colors">
              {vehicle.name}
            </Link>
          </h3>
          {vehicle.rating > 0 ? (
            <StarRating rating={vehicle.rating} showValue />
          ) : (
            <span className="shrink-0 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
              Verified
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-sm text-muted">
          <Icon name="seat" className="h-4 w-4 text-amber-500/80" />
          {vehicle.seatingCapacity} Seater
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {vehicle.features.slice(0, 4).map((feature) => (
            <Badge key={feature}>{feature}</Badge>
          ))}
          {vehicle.features.length > 4 && (
            <Badge>+{vehicle.features.length - 4}</Badge>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-line-subtle pt-4">
          <div>
            <p className="mb-1 text-xs text-muted">Vehicle hire from</p>
            <span className="font-display text-lg font-bold text-primary-900 dark:text-amber-300">
              ₹{vehicle.pricePerDay.toLocaleString("en-IN")}
            </span>
            <span className="text-sm text-muted"> / day</span>
          </div>
          <Magnetic strength={0.25} radius={70}>
            <Button
              href={`/booking?vehicle=${vehicle.id}`}
              disabled={!vehicle.isAvailable}
              variant="accent"
              size="sm"
              iconRight="arrow-right"
            >
              Choose a trip
            </Button>
          </Magnetic>
        </div>
      </div>
    </Card>
  );
}
