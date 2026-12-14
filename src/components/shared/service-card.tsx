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

  const handleViewDetails = () => {
    if (!user) {
      toast.info("Please sign in to view full details and send booking requests.");
      router.push(
        `/sign-in?redirect=${encodeURIComponent(`/services/${service._id}`)}`
      );
      return;
    }
    router.push(`/services/${service._id}`);
  };

  return (
    <article
      onClick={handleViewDetails}
      className="group flex h-full cursor-pointer flex-col"
    >
      {/* Borderless Editorial Photo */}
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl bg-muted">
        <Image
          src={coverImage}
          alt={service.serviceName}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
      </div>

      {/* Magazine Typography */}
      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5B6049]">
          <span className="truncate">{service.category}</span>
          <span className="flex shrink-0 items-center gap-1 text-muted-foreground">
            <MapPin className="h-3 w-3 text-[#5B6049]/70" />
            {service.location}
          </span>
        </div>

        <h3 className="mt-2 font-serif text-[1.55rem] font-medium leading-snug text-foreground transition-colors group-hover:text-primary">
          {service.serviceName}
        </h3>

        <div className="mt-auto flex items-center justify-between gap-4 pt-4">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">
              {vendorDisplay}
            </p>
            <p className="mt-0.5 font-serif text-2xl font-medium text-foreground">
              {formatCurrency(service.price)}
            </p>
          </div>

          <span className="relative inline-flex shrink-0 items-center gap-2 overflow-hidden rounded-lg bg-[#1E352D] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
            <span className="absolute -inset-[1px] translate-x-full bg-[#5B6049] transition-transform duration-300 ease-out group-hover:translate-x-0" />
            <span className="relative z-10">Details</span>
            <ArrowRight className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
