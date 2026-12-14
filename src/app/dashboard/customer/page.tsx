"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Calendar, CheckCircle2, Clock, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { ServiceCard } from "@/components/shared/service-card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SEED_SERVICES } from "@/data/wedding-data";
import { apiRequest, formatDate } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { BookingRequest, WeddingService } from "@/types";

export default function CustomerOverviewPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [recommended, setRecommended] = useState<WeddingService[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [bkRes, srvRes] = await Promise.all([
          apiRequest<{ bookings: BookingRequest[] }>("/api/bookings/customer"),
          apiRequest<{ services: WeddingService[] }>("/api/services?limit=3"),
        ]);
        if (active) {
          setBookings(bkRes?.bookings || []);
          const visible = (srvRes?.services || []).filter(
            (s) => s.status === "approved" && s.isActive !== false
          );
          setRecommended(
            visible.length > 0 ? visible.slice(0, 3) : SEED_SERVICES.slice(0, 3)
          );
        }
      } catch {
        if (active) {
          const raw = localStorage.getItem("wedplan_preview_bookings");
          setBookings(raw ? JSON.parse(raw) : []);
          setRecommended(SEED_SERVICES.slice(0, 3));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const total = bookings.length;
  const pending = bookings.filter((b) => b.status === "Pending").length;
  const accepted = bookings.filter((b) => b.status === "Accepted").length;
  const rejected = bookings.filter((b) => b.status === "Rejected").length;

  const stats = [
    { label: "Total Requests", value: total, icon: Calendar },
    { label: "Pending", value: pending, icon: Clock },
    { label: "Accepted", value: accepted, icon: CheckCircle2 },
    { label: "Rejected", value: rejected, icon: XCircle },
  ];

  return (
    <DashboardShell
      allowedRoles={["customer"]}
      title={`Welcome, ${user?.name?.split(" ")[0] || "Guest"}`}
      subtitle="Track your wedding service inquiries, confirmed partners, and curated inspirations."
    >
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex items-start justify-between rounded-2xl bg-card p-6 shadow-[0_10px_30px_-20px_rgba(24,27,25,0.12)]"
              >
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-3 font-serif text-4xl font-medium text-foreground">
                    {stat.value}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F6F3] text-[#5B6049]">
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Booking Inquiries */}
      <div className="mt-8 rounded-2xl bg-card p-5 shadow-[0_10px_30px_-20px_rgba(24,27,25,0.1)] sm:mt-10 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-medium text-foreground">
              Recent Booking Requests
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review latest responses from your chosen wedding vendors.
            </p>
          </div>
          <Link
            href="/dashboard/customer/bookings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "inline-flex h-10 items-center gap-2 rounded-full bg-background px-5 text-xs font-medium uppercase tracking-[0.14em]"
            )}
          >
            <span>View All Bookings</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-between gap-5 rounded-2xl bg-[#F5F6F3] px-5 py-7 text-center sm:flex-row sm:px-8 sm:py-9 sm:text-left">
            <div>
              <p className="font-serif text-2xl text-foreground">
                Begin building your wedding team
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                You haven&apos;t sent any booking requests yet. Explore vetted
                venues and artisans below.
              </p>
            </div>
            <Link
              href="/services"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-11 shrink-0 rounded-full bg-[#1E352D] px-7 text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#5B6049]"
              )}
            >
              Browse Services
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {bookings.slice(0, 5).map((booking) => {
              const serviceName =
                booking.serviceName ||
                (typeof booking.serviceId === "object"
                  ? booking.serviceId.serviceName
                  : "Wedding Service");
              const vendorName =
                booking.vendorBusinessName ||
                booking.vendorName ||
                (typeof booking.vendorId === "object"
                  ? booking.vendorId.businessName || booking.vendorId.name
                  : "Vendor");

              return (
                <div
                  key={booking._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#F5F6F3] p-4"
                >
                  <div>
                    <p className="font-serif text-xl font-medium text-foreground">
                      {serviceName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {vendorName} &middot; Event on{" "}
                      {formatDate(booking.eventDate)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5B6049]">
                    {booking.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Curated Wedding Services Strip */}
      <div className="mt-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-primary">
              Curated For You
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-foreground">
              Recommended Wedding Offerings
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-primary hover:text-foreground"
          >
            <span>Explore All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(recommended.length > 0 ? recommended : SEED_SERVICES.slice(0, 3)).map(
            (service) => (
              <ServiceCard key={service._id} service={service} />
            )
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
