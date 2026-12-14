"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Loader2 } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { apiRequest, formatCurrency } from "@/lib/api";

interface VerifiedPaymentInfo {
  verified: boolean;
  status: string;
  amount?: number;
  currency?: string;
  plan?: string;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { refreshUser } = useAuth();
  const [checking, setChecking] = useState(true);
  const [info, setInfo] = useState<VerifiedPaymentInfo | null>(null);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!sessionId) {
        setChecking(false);
        return;
      }
      try {
        const res = await apiRequest<VerifiedPaymentInfo>(
          `/api/payments/session/${encodeURIComponent(sessionId)}`
        );
        if (active) {
          setInfo(res);
          if (res?.verified) {
            await refreshUser();
          }
        }
      } catch {
        if (active) {
          setInfo({ verified: false, status: "pending" });
        }
      } finally {
        if (active) setChecking(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [sessionId, refreshUser]);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-6 py-20">
      <div className="w-full rounded-xl bg-card p-10 text-center shadow-[0_18px_50px_-20px_rgba(45,36,38,0.12)]">
        {checking ? (
          <div className="py-6">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
            <h1 className="mt-4 font-serif text-3xl font-medium text-foreground">
              Verifying Payment
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Confirming your Stripe checkout webhook event...
            </p>
          </div>
        ) : info?.verified ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-sage" />
            <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Payment Confirmed
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-foreground">
              Welcome to WedPlan Premium
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Your vendor subscription has been verified and activated. You can
              now publish unlimited wedding services and showcase your studio as
              a Featured vendor.
            </p>
            {info.amount ? (
              <p className="mt-5 font-serif text-2xl text-foreground">
                Paid {formatCurrency(info.amount / 100, info.currency || "USD")}
              </p>
            ) : null}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/dashboard/vendor/add-service"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-11 bg-primary px-6 text-primary-foreground hover:bg-primary/90"
                )}
              >
                Add New Service
              </Link>
              <Link
                href="/dashboard/vendor"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-11 px-6"
                )}
              >
                Go to Vendor Dashboard
              </Link>
            </div>
          </>
        ) : (
          <>
            <Clock className="mx-auto h-12 w-12 text-primary" />
            <h1 className="mt-4 font-serif text-4xl font-medium text-foreground">
              Payment Received — Pending Verification
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Premium access activates automatically once the verified Stripe
              webhook completes. Please refresh your subscription dashboard in a
              moment.
            </p>
            <Link
              href="/dashboard/vendor/subscription"
              className={cn(
                buttonVariants({ variant: "default" }),
                "mt-8 h-11 bg-primary px-7 text-primary-foreground hover:bg-primary/90"
              )}
            >
              Check Subscription Status
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <Suspense fallback={<main className="flex-1" />}>
        <PaymentSuccessContent />
      </Suspense>
      <Footer />
    </div>
  );
}
