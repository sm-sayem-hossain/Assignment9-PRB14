"use client";

import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/components/providers/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, formatCurrency } from "@/lib/api";
import { SEED_SERVICES } from "@/data/wedding-data";
import type { WeddingService } from "@/types";
import { cn } from "@/lib/utils";

export default function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [service, setService] = useState<WeddingService | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const [showBookingForm, setShowBookingForm] = useState(false);
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  // Redirect unauthenticated users to Sign In
  useEffect(() => {
    if (!authLoading && !user) {
      toast.info("Please sign in to view service details.");
      router.replace(`/sign-in?redirect=${encodeURIComponent(`/services/${id}`)}`);
    }
  }, [authLoading, user, router, id]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadService() {
      setLoading(true);
      setNotFoundError(false);
      try {
        const res = await apiRequest<{ service: WeddingService }>(
          `/api/services/${id}`
        );
        if (active && res?.service) {
          setService(res.service);
          return;
        }
        const seeded = SEED_SERVICES.find((s) => s._id === id);
        if (active && seeded) {
          setService(seeded);
        } else if (active) {
          setNotFoundError(true);
        }
      } catch {
        const seeded = SEED_SERVICES.find((s) => s._id === id);
        if (active && seeded) {
          setService(seeded);
        } else if (active) {
          setNotFoundError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadService();
    return () => {
      active = false;
    };
  }, [id, user]);

  if (authLoading || (!user && !notFoundError)) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16 lg:px-10">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="mt-6 h-[440px] w-full rounded-xl" />
        </main>
        <Footer />
      </div>
    );
  }

  const vendorIdString =
    service && typeof service.vendorId === "object"
      ? service.vendorId._id
      : service?.vendorId;

  const vendorBusiness =
    service?.vendorBusinessName ||
    (service && typeof service.vendorId === "object"
      ? service.vendorId.businessName || service.vendorId.name
      : service?.vendorName) ||
    "WedPlan Artisan";

  const isOwnService = Boolean(
    user && vendorIdString && user._id === vendorIdString
  );
  const isAdminUser = user?.role === "admin";
  const isServiceBookable =
    service?.status === "approved" && service?.isActive !== false;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!service || !user) return;

    if (isAdminUser) {
      toast.error("Administrators cannot submit customer booking requests.");
      return;
    }
    if (isOwnService) {
      toast.error("Vendors cannot book their own services.");
      return;
    }
    if (!isServiceBookable) {
      toast.error("This service is not currently available for booking.");
      return;
    }
    if (!eventDate || !eventLocation.trim()) {
      toast.error("Please select an event date and enter your event location.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          serviceId: service._id,
          eventDate,
          eventLocation: eventLocation.trim(),
          message: message.trim(),
        }),
      });
      setBookingSubmitted(true);
      toast.success("Booking request sent to the vendor.");
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        (err instanceof Error &&
          err.message.toLowerCase().includes("failed to fetch"));

      if (isNetworkError) {
        // Save locally for preview testing when Express server is offline
        const existingRaw = localStorage.getItem("wedplan_preview_bookings");
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        const duplicate = existing.some(
          (b: { serviceId: string; eventDate: string; status: string }) =>
            b.serviceId === service._id &&
            b.eventDate === eventDate &&
            (b.status === "Pending" || b.status === "Accepted")
        );
        if (duplicate) {
          toast.error(
            "You already have an active booking request for this service on that date."
          );
          setSubmitting(false);
          return;
        }
        existing.unshift({
          _id: `bk-${Date.now()}`,
          serviceId: service._id,
          vendorId: vendorIdString || "vnd-01",
          customerId: user._id,
          serviceName: service.serviceName,
          serviceImage: service.images?.[0],
          serviceCategory: service.category,
          servicePrice: service.price,
          vendorName: vendorBusiness,
          customerName: user.name,
          customerEmail: user.email,
          eventDate,
          eventLocation: eventLocation.trim(),
          message: message.trim(),
          status: "Pending",
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem(
          "wedplan_preview_bookings",
          JSON.stringify(existing)
        );
        setBookingSubmitted(true);
        toast.success("Booking request submitted.");
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not submit booking request."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Services</span>
        </Link>

        {loading ? (
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <Skeleton className="aspect-[4/3] w-full rounded-xl lg:col-span-7" />
            <div className="space-y-4 lg:col-span-5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        ) : notFoundError || !service ? (
          <div className="mx-auto mt-14 max-w-lg rounded-xl bg-card p-12 text-center">
            <h1 className="font-serif text-4xl font-medium text-foreground">
              Service not found
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              The wedding service you are looking for may have been removed or
              the link is invalid.
            </p>
            <Link
              href="/services"
              className={cn(
                buttonVariants({ variant: "default" }),
                "mt-7 bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              Explore Available Services
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-12 lg:grid-cols-12">
            {/* Multiple Service Images Gallery */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
                <Image
                  src={
                    service.images?.[activeImage] ||
                    service.images?.[0] ||
                    "/images/cat-photography.jpg"
                  }
                  alt={service.serviceName}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>

              {service.images && service.images.length > 1 && (
                <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-4">
                  {service.images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      className={cn(
                        "relative aspect-[4/3] overflow-hidden rounded-lg bg-muted transition-all cursor-pointer",
                        activeImage === idx
                          ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                          : "opacity-75 hover:opacity-100"
                      )}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${service.serviceName} view ${idx + 1}`}
                        fill
                        sizes="20vw"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Service Description */}
              <div className="mt-8 rounded-xl bg-card p-5 sm:mt-10 sm:p-8">
                <h2 className="font-serif text-2xl font-medium text-foreground">
                  About This Service
                </h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {service.description}
                </p>
              </div>
            </div>

            {/* Right Column: Info & Booking */}
            <div className="lg:col-span-5">
              <div className="rounded-xl bg-card p-5 shadow-[0_14px_45px_-20px_rgba(45,36,38,0.12)] sm:p-8">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                  {service.category}
                </p>
                <h1 className="mt-2 font-serif text-3xl font-medium leading-tight text-foreground sm:text-4xl">
                  {service.serviceName}
                </h1>

                <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>{service.location}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-primary" />
                    <span>{vendorBusiness}</span>
                  </span>
                </div>

                <div className="mt-8 rounded-lg bg-cream p-5">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">
                    Package Rate
                  </span>
                  <p className="mt-1 font-serif text-4xl font-medium text-foreground">
                    {formatCurrency(service.price)}
                  </p>
                </div>

                {/* Booking Rules Enforcement */}
                <div className="mt-8">
                  {!isServiceBookable ? (
                    <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                      This service is currently unavailable for new booking
                      requests.
                    </p>
                  ) : isAdminUser ? (
                    <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                      Signed in as Administrator. Customer booking requests are
                      disabled for admin accounts.
                    </p>
                  ) : isOwnService ? (
                    <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                      This is your own published service. Vendors cannot submit
                      booking requests to themselves.
                    </p>
                  ) : bookingSubmitted ? (
                    <div className="rounded-lg bg-sage/10 p-6 text-center">
                      <CheckCircle2 className="mx-auto h-8 w-8 text-sage" />
                      <h3 className="mt-3 font-serif text-2xl font-medium text-foreground">
                        Request Submitted
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Your booking request is now pending vendor review. Track
                        updates anytime from your dashboard.
                      </p>
                      <Link
                        href="/dashboard/customer/bookings"
                        className={cn(
                          buttonVariants({ variant: "default" }),
                          "mt-5 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        )}
                      >
                        View My Bookings
                      </Link>
                    </div>
                  ) : !showBookingForm ? (
                    <Button
                      onClick={() => setShowBookingForm(true)}
                      size="lg"
                      className="h-12 w-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      Request Booking for Your Date
                    </Button>
                  ) : (
                    <form onSubmit={handleBookingSubmit} className="space-y-4">
                      <h3 className="font-serif text-2xl font-medium text-foreground">
                        Booking Inquiry
                      </h3>
                      <div className="space-y-1.5">
                        <Label htmlFor="eventDate">Event Date</Label>
                        <Input
                          id="eventDate"
                          type="date"
                          required
                          min={new Date().toISOString().split("T")[0]}
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="h-11 bg-background"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="eventLocation">Event Venue / City</Label>
                        <Input
                          id="eventLocation"
                          required
                          value={eventLocation}
                          onChange={(e) => setEventLocation(e.target.value)}
                          placeholder="e.g., Gulshan Lake Club, Dhaka"
                          className="h-11 bg-background"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="message">Additional Message</Label>
                        <Textarea
                          id="message"
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share guest count, ceremony style, or special preferences..."
                          className="bg-background"
                        />
                      </div>
                      <div className="flex gap-3 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowBookingForm(false)}
                          className="h-11 flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={submitting}
                          className="h-11 flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            "Send Request"
                          )}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
