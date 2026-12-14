"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { formatCurrency } from "@/lib/api";
import type { WeddingService } from "@/types";

export function ServiceCard({ service }: { service: WeddingService }) {
  const router = useRouter();
  const { user } = useAuth();

  const coverImage = service.images?.[0] || "/images/cat-photography.jpg";
  const vendorDisplay =
    service.vendorBusinessName ||
    (typeof service.vendorId === "object"
      ? service.vendorId.businessName || service.vendorId.name
      : service.vendorName) ||
    "WedPlan Artisan";

  const isPremiumVendor =
    service.vendorPlan === "premium" ||
    (typeof service.vendorId === "object" &&
      service.vendorId.subscriptionPlan === "premium");

  const handleViewDetails = () => {
    if (!user) {
      toast.info("Please sign in to view full details and send booking requests.");
      router.push(`/sign-in?redirect=${encodeURIComponent(`/services/${service._id}`)}`);
      return;
    }
    router.push(`/services/${service._id}`);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg bg-card transition-shadow duration-300 hover:shadow-[0_14px_40px_-14px_rgba(45,36,38,0.12)]">
      <div
        onClick={handleViewDetails}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-muted"
      >
        <Image
          src={coverImage}
          alt={service.serviceName}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
          {service.category}
        </p>

        <h3
          onClick={handleViewDetails}
          className="mt-2 cursor-pointer font-serif text-2xl font-medium leading-snug text-foreground transition-colors group-hover:text-primary"
        >
          {service.serviceName}
        </h3>

        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span className="truncate">
            By <span className="font-medium text-foreground/85">{vendorDisplay}</span>
            {isPremiumVendor && (
              <span className="ml-1.5 text-[11px] italic text-sage">
                (Featured)
              </span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-1 pl-2">
            <MapPin className="h-3.5 w-3.5 text-primary/80" />
            {service.location}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-6">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
              Starting at
            </span>
            <span className="font-serif text-2xl font-medium text-foreground">
              {formatCurrency(service.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleViewDetails}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-all hover:gap-3 hover:text-foreground cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
