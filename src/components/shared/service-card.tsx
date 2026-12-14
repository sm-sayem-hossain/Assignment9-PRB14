"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowUpRight, MapPin } from "lucide-react";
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
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-card transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(30,27,24,0.18)]"
    >
      {/* Editorial Image Frame */}
      <div className="relative aspect-[5/4] w-full overflow-hidden bg-muted">
        <Image
          src={coverImage}
          alt={service.serviceName}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      </div>

      {/* Editorial Card Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3 text-[10px] font-medium uppercase tracking-[0.18em] text-primary">
          <span className="truncate">{service.category}</span>
          <span className="flex shrink-0 items-center gap-1 text-muted-foreground">
            <MapPin className="h-3 w-3 text-primary/70" />
            {service.location}
          </span>
        </div>

        <h3 className="mt-3 font-serif text-[1.45rem] font-normal leading-[1.22] text-foreground transition-colors group-hover:text-primary">
          {service.serviceName}
        </h3>

        <p className="mt-2 text-xs text-muted-foreground">
          Curated by{" "}
          <span className="font-medium text-foreground/85">{vendorDisplay}</span>
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between border-t border-border/70 pt-4">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Starting from
              </span>
              <span className="font-serif text-2xl font-medium text-foreground">
                {formatCurrency(service.price)}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition-colors group-hover:text-primary">
              <span>View</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
