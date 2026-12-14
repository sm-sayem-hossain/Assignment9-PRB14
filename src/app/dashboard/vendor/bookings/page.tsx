"use client";

import { useEffect, useState } from "react";
import { Calendar, Check, Loader2, MapPin, User as UserIcon, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, formatDate } from "@/lib/api";
import type { BookingRequest } from "@/types";
import { cn } from "@/lib/utils";

export default function VendorBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadBookings() {
      setLoading(true);
      try {
        const res = await apiRequest<{ bookings: BookingRequest[] }>(
          "/api/bookings/vendor"
        );
        if (active) setBookings(res?.bookings || []);
      } catch {
        if (active) {
          const raw = localStorage.getItem("wedplan_preview_bookings");
          setBookings(raw ? JSON.parse(raw) : []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBookings();
    return () => {
      active = false;
    };
  }, [user]);

  const handleDecision = async (
    bookingId: string,
    decision: "Accepted" | "Rejected"
  ) => {
    setProcessingId(bookingId);
    try {
      await apiRequest(`/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: decision }),
      });
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: decision } : b))
      );
      toast.success(`Booking request ${decision.toLowerCase()}.`);
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        const updated = bookings.map((b) =>
          b._id === bookingId ? { ...b, status: decision } : b
        );
        setBookings(updated);
        localStorage.setItem(
          "wedplan_preview_bookings",
          JSON.stringify(updated)
        );
        toast.success(`Booking request ${decision.toLowerCase()}.`);
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not update booking status."
        );
      }
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <DashboardShell
      allowedRoles={["vendor"]}
      title="Booking Requests"
      subtitle="Review incoming client inquiries. Once accepted or rejected, a decision is final."
    >
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-36 w-full rounded-xl" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl bg-card p-12 text-center">
          <h2 className="font-serif text-3xl text-foreground">
            No booking requests yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            When couples submit inquiries on your wedding services, they will
            appear here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((bk) => {
            const serviceName =
              bk.serviceName ||
              (typeof bk.serviceId === "object"
                ? bk.serviceId.serviceName
                : "Wedding Service");
            const customerName =
              bk.customerName ||
              (typeof bk.customerId === "object"
                ? bk.customerId.name
                : "Customer");
            const customerEmail =
              bk.customerEmail ||
              (typeof bk.customerId === "object"
                ? bk.customerId.email
                : undefined);

            const isPending = bk.status === "Pending";

            return (
              <div
                key={bk._id}
                className="flex flex-col justify-between gap-6 rounded-xl bg-card p-6 lg:flex-row lg:items-center"
              >
                <div className="space-y-2">
                  <p
                    className={cn(
                      "text-[11px] font-semibold uppercase tracking-[0.18em]",
                      bk.status === "Accepted"
                        ? "text-sage"
                        : bk.status === "Rejected" || bk.status === "Cancelled"
                          ? "text-destructive"
                          : "text-primary"
                    )}
                  >
                    {bk.status}
                  </p>
                  <h3 className="font-serif text-2xl font-medium text-foreground">
                    {serviceName}
                  </h3>
                  <div className="flex flex-wrap gap-5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <UserIcon className="h-3.5 w-3.5 text-primary" />
                      {customerName}
                      {customerEmail ? ` (${customerEmail})` : ""}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      Event: {formatDate(bk.eventDate)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {bk.eventLocation}
                    </span>
                  </div>
                  {bk.message && (
                    <p className="pt-2 text-sm leading-relaxed text-foreground/85">
                      &ldquo;{bk.message}&rdquo;
                    </p>
                  )}
                </div>

                {isPending && (
                  <div className="flex shrink-0 items-center gap-3">
                    <Button
                      size="sm"
                      disabled={processingId === bk._id}
                      onClick={() => handleDecision(bk._id, "Accepted")}
                      className="h-10 bg-sage px-5 text-white hover:bg-sage/90"
                    >
                      {processingId === bk._id ? (
                        <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="mr-1.5 h-4 w-4" />
                      )}
                      Accept
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={processingId === bk._id}
                      onClick={() => handleDecision(bk._id, "Rejected")}
                      className="h-10 px-5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <X className="mr-1.5 h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
