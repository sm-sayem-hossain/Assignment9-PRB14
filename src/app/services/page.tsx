"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ServiceCard } from "@/components/shared/service-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import { SEED_SERVICES } from "@/data/wedding-data";
import { WEDDING_CATEGORIES, type WeddingService } from "@/types";

type SortOption = "newest" | "price-asc" | "price-desc";

function BrowseServicesContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  const [services, setServices] = useState<WeddingService[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  useEffect(() => {
    let active = true;
    async function fetchServices() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set("search", searchQuery.trim());
        if (selectedCategory !== "all") params.set("category", selectedCategory);
        if (selectedLocation !== "all") params.set("location", selectedLocation);
        params.set("sort", sortBy);

        const res = await apiRequest<{ services: WeddingService[] }>(
          `/api/services?${params.toString()}`
        );
        if (active && Array.isArray(res?.services)) {
          setServices(
            res.services.filter(
              (s) => s.status === "approved" && s.isActive !== false
            )
          );
          return;
        }
        if (active) setServices(SEED_SERVICES);
      } catch {
        if (active) setServices(SEED_SERVICES);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchServices();
    return () => {
      active = false;
    };
  }, [searchQuery, selectedCategory, selectedLocation, sortBy]);

  const availableLocations = useMemo(() => {
    const base = services.length > 0 ? services : SEED_SERVICES;
    const unique = Array.from(new Set(base.map((s) => s.location).filter(Boolean)));
    return unique.sort();
  }, [services]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = services.filter((service) => {
      if (service.status !== "approved" || service.isActive === false) {
        return false;
      }
      if (selectedCategory !== "all" && service.category !== selectedCategory) {
        return false;
      }
      if (selectedLocation !== "all" && service.location !== selectedLocation) {
        return false;
      }
      if (q) {
        const vendorText =
          service.vendorBusinessName || service.vendorName || "";
        const match =
          service.serviceName.toLowerCase().includes(q) ||
          service.description.toLowerCase().includes(q) ||
          service.location.toLowerCase().includes(q) ||
          vendorText.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [services, searchQuery, selectedCategory, selectedLocation, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedLocation !== "all" ||
    sortBy !== "newest";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedLocation("all");
    setSortBy("newest");
  };

  return (
    <main className="flex-1">
      {/* Page Header */}
      <section className="bg-cream py-10 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
            Curated Directory
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            Browse wedding{" "}
            <span className="italic font-normal text-primary">services</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Explore vetted venues, photographers, florists, stylists, and
            culinary partners available for your upcoming wedding date.
          </p>

          {/* Clean Filter Bar */}
          <div className="mt-10 grid gap-3.5 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by service name, studio, or style..."
                className="h-11 w-full rounded-xl border-transparent bg-white pl-10 text-sm shadow-[0_6px_20px_-12px_rgba(24,27,25,0.12)] focus-visible:border-primary/40"
                aria-label="Search services"
              />
            </div>

            <div className="md:col-span-3">
              <Select
                value={selectedCategory}
                onValueChange={(v) => v && setSelectedCategory(v)}
              >
                <SelectTrigger className="!h-11 w-full rounded-xl border-transparent bg-white px-3.5 text-sm shadow-[0_6px_20px_-12px_rgba(24,27,25,0.12)]">
                  <SelectValue>
                    {selectedCategory === "all"
                      ? "All Categories"
                      : selectedCategory}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {WEDDING_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select
                value={selectedLocation}
                onValueChange={(v) => v && setSelectedLocation(v)}
              >
                <SelectTrigger className="!h-11 w-full rounded-xl border-transparent bg-white px-3.5 text-sm shadow-[0_6px_20px_-12px_rgba(24,27,25,0.12)]">
                  <SelectValue>
                    {selectedLocation === "all"
                      ? "All Locations"
                      : selectedLocation}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {availableLocations.map((loc) => (
                    <SelectItem key={loc} value={loc}>
                      {loc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select
                value={sortBy}
                onValueChange={(val) => val && setSortBy(val as SortOption)}
              >
                <SelectTrigger className="!h-11 w-full rounded-xl border-transparent bg-white px-3.5 text-sm shadow-[0_6px_20px_-12px_rgba(24,27,25,0.12)]">
                  <SelectValue>
                    {sortBy === "price-asc"
                      ? "Price: Low to High"
                      : sortBy === "price-desc"
                        ? "Price: High to Low"
                        : "Newest First"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Summary Row */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              <span>
                Showing{" "}
                <strong className="font-medium text-foreground">
                  {filteredServices.length}
                </strong>{" "}
                curated{" "}
                {filteredServices.length === 1 ? "service" : "services"}
              </span>
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-primary hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Listing Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
        {loading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="overflow-hidden rounded-lg bg-card p-4">
                <Skeleton className="aspect-[4/3] w-full rounded-md" />
                <Skeleton className="mt-4 h-3 w-28" />
                <Skeleton className="mt-3 h-7 w-3/4" />
                <Skeleton className="mt-4 h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="mx-auto max-w-md rounded-lg bg-card px-8 py-14 text-center">
            <p className="font-serif text-3xl text-foreground">
              No matching services found
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Try broadening your search query, clearing a location filter, or
              exploring another wedding category.
            </p>
            <Button
              onClick={resetFilters}
              className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Reset All Filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function BrowseServicesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-16 lg:px-10">
            <Skeleton className="h-12 w-72" />
            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="h-80 w-full rounded-lg" />
              ))}
            </div>
          </main>
        }
      >
        <BrowseServicesContent />
      </Suspense>
      <Footer />
    </div>
  );
}
