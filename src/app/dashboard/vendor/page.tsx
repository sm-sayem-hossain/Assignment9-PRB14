"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, PlusCircle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, formatCurrency, formatDate } from "@/lib/api";
import type { BookingRequest, WeddingService } from "@/types";

export default function VendorOverviewPage() {
  const { user } = useAuth();
  const [services, setServices] = useState<WeddingService[]>([]);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [srvRes, bkRes] = await Promise.all([
          apiRequest<{ services: WeddingService[] }>("/api/services/vendor"),
          apiRequest<{ bookings: BookingRequest[] }>("/api/bookings/vendor"),
        ]);
        if (active) {
          setServices(srvRes?.services || []);
          setBookings(bkRes?.bookings || []);
        }
      } catch {
        if (active) {
          const localSrv = localStorage.getItem("wedplan_preview_vendor_services");
          const localBk = localStorage.getItem("wedplan_preview_bookings");
          setServices(localSrv ? JSON.parse(localSrv) : []);
          setBookings(localBk ? JSON.parse(localBk) : []);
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

  const totalServices = services.length;
  const activeServices = services.filter(
    (s) => s.status === "approved" && s.isActive !== false
  ).length;
  const pendingBookings = bookings.filter((b) => b.status === "Pending").length;
  const acceptedBookings = bookings.filter(
    (b) => b.status === "Accepted"
  ).length;
  const currentPlan =
    user?.subscriptionPlan === "premium" ? "Premium Plan" : "Free Plan";

  const stats = [
    { label: "Total Services", value: String(totalServices) },
    { label: "Active Services", value: String(activeServices) },
    { label: "Pending Requests", value: String(pendingBookings) },
    { label: "Accepted Bookings", value: String(acceptedBookings) },
    { label: "Subscription Plan", value: currentPlan },
  ];

  return (
    <DashboardShell
      allowedRoles={["vendor"]}
      title={user?.businessName || `Welcome, ${user?.name || "Partner"}`}
      subtitle="Monitor your wedding offerings, client booking requests, and studio subscription."
    >
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-xl bg-card p-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-3 font-serif text-3xl font-medium text-foreground">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 sm:mt-10 sm:gap-8 lg:grid-cols-2">
        {/* Recent Services */}
        <div className="rounded-xl bg-card p-5 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-medium text-foreground">
              Your Services
            </h2>
            <Link
              href="/dashboard/vendor/add-service"
              className={cn(
                buttonVariants({ size: "sm" }),
                "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              <PlusCircle className="mr-1.5 h-4 w-4" />
              Add Service
            </Link>
          </div>
          {services.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              You have not published any services yet. Create your first wedding
              offering to start receiving inquiries.
            </p>
          ) : (
            <div className="mt-6 space-y-3">
              {services.slice(0, 4).map((srv) => (
                <div
                  key={srv._id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-background p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-xl font-medium">
                      {srv.serviceName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {srv.category} &middot; {formatCurrency(srv.price)}
                    </p>
                  </div>
                  <span className="text-xs font-medium uppercase tracking-wider text-primary">
                    {srv.status}
                  </span>
                </div>
              ))}
              <Link
                href="/dashboard/vendor/services"
                className="inline-flex items-center gap-1.5 pt-2 text-xs font-medium uppercase tracking-wider text-primary hover:text-foreground"
              >
                <span>Manage all services</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Recent Inquiries */}
        <div className="rounded-xl bg-card p-5 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-medium text-foreground">
              Booking Requests
            </h2>
            <Link
              href="/dashboard/vendor/bookings"
              className="text-xs font-medium uppercase tracking-wider text-primary hover:text-foreground"
            >
              View All
            </Link>
          </div>
          {bookings.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              No client booking requests received yet.
            </p>
          ) : (
            <div className="mt-6 space-y-3">
              {bookings.slice(0, 4).map((bk) => (
                <div
                  key={bk._id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-background p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-xl font-medium">
                      {bk.customerName || "Client Inquiry"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(bk.eventDate)} &middot; {bk.eventLocation}
                    </p>
                  </div>
                  <span className="text-xs font-medium uppercase tracking-wider text-primary">
                    {bk.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
