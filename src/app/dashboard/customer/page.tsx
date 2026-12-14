"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, formatDate } from "@/lib/api";
import type { BookingRequest } from "@/types";

export default function CustomerOverviewPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await apiRequest<{ bookings: BookingRequest[] }>(
          "/api/bookings/customer"
        );
        if (active && Array.isArray(res?.bookings)) {
          setBookings(res.bookings);
          return;
        }
      } catch {
        if (active) {
          const raw = localStorage.getItem("wedplan_preview_bookings");
          setBookings(raw ? JSON.parse(raw) : []);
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
    { label: "Total Booking Requests", value: total },
    { label: "Pending Bookings", value: pending },
    { label: "Accepted Bookings", value: accepted },
    { label: "Rejected Bookings", value: rejected },
  ];

  return (
    <DashboardShell
      allowedRoles={["customer"]}
      title={`Welcome, ${user?.name?.split(" ")[0] || "Guest"}`}
      subtitle="Track your wedding service inquiries and confirmed vendors in one calm place."
    >
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-xl bg-card p-6">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-3 font-serif text-4xl font-medium text-foreground">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 rounded-xl bg-card p-8">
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
              "inline-flex h-10 items-center gap-2 bg-background text-sm"
            )}
          >
            <span>View All Bookings</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3">
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="mt-8 rounded-lg bg-cream p-8 text-center">
            <p className="font-serif text-2xl text-foreground">
              No booking requests yet
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Explore curated venues, photographers, and florists to send your
              first inquiry.
            </p>
            <Link
              href="/services"
              className={cn(
                buttonVariants({ variant: "default" }),
                "mt-5 bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              Explore Wedding Services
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
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-background p-4"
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
                  <span className="text-xs font-medium uppercase tracking-wider text-primary">
                    {booking.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
