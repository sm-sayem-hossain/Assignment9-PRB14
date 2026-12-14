"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { apiRequest, formatDate } from "@/lib/api";

export default function VendorSubscriptionPage() {
  const { user } = useAuth();
  const [upgrading, setUpgrading] = useState(false);

  const isPremium = user?.subscriptionPlan === "premium";

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const res = await apiRequest<{ url: string }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
        }
      );
      if (res?.url) {
        window.location.href = res.url;
        return;
      }
      throw new Error("Stripe Checkout URL was not returned.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not start Stripe Checkout session. Verify the backend server is running."
      );
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <DashboardShell
      allowedRoles={["vendor"]}
      title="Subscription Plans"
      subtitle="Expand your studio reach with unlimited active listings and featured vendor visibility."
    >
      {isPremium && (
        <div className="mb-8 rounded-xl bg-sage/12 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">
            Active Membership
          </p>
          <h2 className="mt-1 font-serif text-3xl font-medium text-foreground">
            You are subscribed to WedPlan Premium
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Unlimited active wedding services and Featured Artisan status are
            enabled on your account.
            {user?.subscriptionExpiresAt
              ? ` Renews ${formatDate(user.subscriptionExpiresAt)}.`
              : ""}
          </p>
        </div>
      )}

      <div className="grid max-w-4xl gap-8 md:grid-cols-2">
        {/* Free Plan */}
        <div className="flex flex-col rounded-xl bg-card p-5 sm:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Starter Tier
          </p>
          <h3 className="mt-2 font-serif text-3xl font-medium text-foreground">
            Free Plan
          </h3>
          <p className="mt-4 font-serif text-4xl font-medium text-foreground">
            $0{" "}
            <span className="font-sans text-sm font-normal text-muted-foreground">
              / forever
            </span>
          </p>

          <ul className="mt-8 flex-1 space-y-3.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-primary" />
              <span>Maximum 3 Active Services</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-primary" />
              <span>Basic Vendor Dashboard</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-primary" />
              <span>Booking Request Management</span>
            </li>
          </ul>

          <Button
            disabled
            variant="outline"
            className="mt-8 h-11 w-full bg-background"
          >
            {isPremium ? "Included in Premium" : "Current Plan"}
          </Button>
        </div>

        {/* Premium Plan */}
        <div className="flex flex-col rounded-xl bg-plum p-5 text-[#FAF7F2] sm:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#E0A79A]">
            Professional Tier
          </p>
          <h3 className="mt-2 font-serif text-3xl font-medium text-white">
            Premium Plan
          </h3>
          <p className="mt-4 font-serif text-4xl font-medium text-white">
            $29{" "}
            <span className="font-sans text-sm font-normal text-[#D6C7CC]">
              / month
            </span>
          </p>

          <ul className="mt-8 flex-1 space-y-3.5 text-sm text-[#E7DCE0]">
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#E0A79A]" />
              <span>Unlimited Active Services</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#E0A79A]" />
              <span>Featured Vendor Recognition</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-[#E0A79A]" />
              <span>All Free Plan Features</span>
            </li>
          </ul>

          {isPremium ? (
            <Button
              disabled
              className="mt-8 h-11 w-full bg-[#FAF7F2] text-foreground"
            >
              Active Plan
            </Button>
          ) : (
            <Button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="mt-8 h-11 w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {upgrading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : (
                "Upgrade to Premium"
              )}
            </Button>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
