"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Calendar, Eye, Loader2, MapPin, XCircle } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, formatDate } from "@/lib/api";
import type { BookingRequest } from "@/types";
import { cn } from "@/lib/utils";

export default function CustomerBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<BookingRequest | null>(
    null
  );
  const [cancellingId, setCancellingId] = useState<string | null>(null);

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

  const handleCancelBooking = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      await apiRequest(`/api/bookings/${bookingId}/cancel`, {
        method: "PATCH",
      });
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId ? { ...b, status: "Cancelled" } : b
        )
      );
      toast.success("Booking request cancelled.");
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        const updated = bookings.map((b) =>
          b._id === bookingId ? { ...b, status: "Cancelled" as const } : b
        );
        setBookings(updated);
        localStorage.setItem(
          "wedplan_preview_bookings",
          JSON.stringify(updated)
        );
        toast.success("Booking request cancelled.");
      } else {
        toast.error(
          err instanceof Error ? err.message : "Could not cancel booking."
        );
      }
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <DashboardShell
      allowedRoles={["customer"]}
      title="My Bookings"
      subtitle="View all booking inquiries you have sent and manage pending requests."
    >
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl bg-card p-12 text-center">
          <h2 className="font-serif text-3xl text-foreground">
            You have no bookings yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Browse our wedding collective to request availability for your event
            date.
          </p>
          <Link
            href="/services"
            className={cn(
              buttonVariants({ variant: "default" }),
              "mt-6 bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            Browse Services
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const serviceObj =
              typeof booking.serviceId === "object" ? booking.serviceId : null;
            const serviceName =
              booking.serviceName ||
              serviceObj?.serviceName ||
              "Wedding Service";
            const serviceImage =
              booking.serviceImage ||
              serviceObj?.images?.[0] ||
              "/images/cat-photography.jpg";
            const vendorName =
              booking.vendorBusinessName ||
              booking.vendorName ||
              (typeof booking.vendorId === "object"
                ? booking.vendorId.businessName || booking.vendorId.name
                : "WedPlan Vendor");

            return (
              <div
                key={booking._id}
                className="flex flex-col gap-6 rounded-xl bg-card p-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-5">
                  <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={serviceImage}
                      alt={serviceName}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p
                      className={cn(
                        "text-[11px] font-semibold uppercase tracking-[0.18em]",
                        booking.status === "Accepted"
                          ? "text-sage"
                          : booking.status === "Rejected" ||
                              booking.status === "Cancelled"
                            ? "text-destructive"
                            : "text-primary"
                      )}
                    >
                      {booking.status}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-foreground">
                      {serviceName}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Vendor: {vendorName}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        Event: {formatDate(booking.eventDate)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        {booking.eventLocation}
                      </span>
                      <span>Requested {formatDate(booking.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedBooking(booking)}
                    className="h-9 bg-background"
                  >
                    <Eye className="mr-1.5 h-3.5 w-3.5" />
                    Details
                  </Button>
                  {booking.status === "Pending" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={cancellingId === booking._id}
                      onClick={() => handleCancelBooking(booking._id)}
                      className="h-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      {cancellingId === booking._id ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <XCircle className="mr-1.5 h-3.5 w-3.5" />
                      )}
                      Cancel Request
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Details Dialog */}
      <Dialog
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => !open && setSelectedBooking(null)}
      >
        <DialogContent className="bg-card sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-3xl font-medium">
              Booking Request Details
            </DialogTitle>
            <DialogDescription>
              Submitted on {formatDate(selectedBooking?.createdAt)}
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="mt-2 space-y-4 text-sm">
              <div className="rounded-lg bg-cream p-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Service
                </p>
                <p className="mt-1 font-serif text-xl font-medium text-foreground">
                  {selectedBooking.serviceName ||
                    (typeof selectedBooking.serviceId === "object"
                      ? selectedBooking.serviceId.serviceName
                      : "Wedding Service")}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Event Date
                  </p>
                  <p className="mt-1 font-medium">
                    {formatDate(selectedBooking.eventDate)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Status
                  </p>
                  <p className="mt-1 font-medium text-primary">
                    {selectedBooking.status}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Event Location
                </p>
                <p className="mt-1 font-medium">
                  {selectedBooking.eventLocation}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Your Message
                </p>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  {selectedBooking.message || "No additional notes provided."}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
