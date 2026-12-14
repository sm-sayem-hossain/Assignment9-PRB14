"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PaymentCancelPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-6 py-20">
        <div className="w-full rounded-xl bg-card p-10 text-center shadow-[0_18px_50px_-20px_rgba(45,36,38,0.12)]">
          <XCircle className="mx-auto h-12 w-12 text-primary" />
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Checkout Cancelled
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-foreground">
            No payment was processed
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Your Stripe Checkout session was cancelled. Your vendor account
            remains on its current plan, and you can upgrade anytime.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/dashboard/vendor/subscription"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-11 bg-primary px-6 text-primary-foreground hover:bg-primary/90"
              )}
            >
              Return to Subscription Plans
            </Link>
            <Link
              href="/dashboard/vendor"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 px-6"
              )}
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
