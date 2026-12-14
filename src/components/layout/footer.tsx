"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Phone, Globe, Camera, Share2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { WEDDING_CATEGORIES } from "@/types";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error("Please enter your email address.");
      return;
    }
    try {
      setSubscribing(true);
      const res = await apiRequest<{ message?: string }>("/api/subscribers", {
        method: "POST",
        body: JSON.stringify({ email: trimmed }),
      });
      toast.success(
        res?.message || "You are subscribed to WedPlan seasonal wedding notes."
      );
      setEmail("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not subscribe right now."
      );
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="mt-auto bg-[#F7F8F6] pt-12 text-foreground sm:pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Top Botanical Emerald Inspiration Card (inspired by uploaded footer refs) */}
        <div className="relative overflow-hidden rounded-3xl bg-[#1E352D] px-5 py-9 text-white sm:px-12 sm:py-14">
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(50% 80% at 95% 100%, rgba(215,226,200,0.16) 0%, rgba(215,226,200,0) 70%)",
            }}
          />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#D7E2C8]">
                Wedding Notes &amp; Inspiration
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal leading-tight text-white sm:text-4xl">
                Plan your celebration with{" "}
                <span className="italic text-[#D7E2C8]">calm clarity</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
                Receive curated venue openings, seasonal floral guides, and
                handpicked wedding artisans straight to your inbox.
              </p>
            </div>

            <form
              onSubmit={handleSubscribe}
              className="flex flex-col gap-3 sm:flex-row sm:items-center lg:col-span-6 lg:justify-end"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for updates"
                className="h-12 w-full rounded-full border border-white/15 bg-white/10 px-6 text-sm text-white placeholder:text-white/55 focus:border-[#D7E2C8] focus:outline-none sm:max-w-xs"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="group relative inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-[#D7E2C8] px-7 text-xs font-semibold uppercase tracking-[0.16em] text-[#1E352D] disabled:opacity-60"
              >
                <span className="absolute -inset-[1px] translate-x-full bg-[#5B6049] transition-transform duration-300 ease-out group-hover:translate-x-0" />
                <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
                  {subscribing ? "Saving..." : "Subscribe"}
                </span>
                <ArrowRight className="relative z-10 h-3.5 w-3.5 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
              </button>
            </form>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid gap-9 py-12 sm:gap-12 sm:py-16 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Description */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-baseline gap-1 font-serif text-3xl tracking-tight text-foreground"
            >
              <span>Wed</span>
              <span className="italic font-normal text-[#5B6049]">Plan</span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Connecting couples with distinguished wedding venues, editorial
              photographers, bespoke florists, and culinary artisans.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-[#1E352D] hover:text-[#1E352D]"
              >
                <Camera className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-[#1E352D] hover:text-[#1E352D]"
              >
                <Share2 className="h-4 w-4" />
              </a>
              <a
                href="https://wedplan.example.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan Website"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-[#1E352D] hover:text-[#1E352D]"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="transition-colors hover:text-[#1E352D]">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="transition-colors hover:text-[#1E352D]"
                >
                  Browse Services
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-in"
                  className="transition-colors hover:text-[#1E352D]"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-up"
                  className="transition-colors hover:text-[#1E352D]"
                >
                  Become a Member
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
              Services
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {WEDDING_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/services?category=${encodeURIComponent(category)}`}
                    className="transition-colors hover:text-[#1E352D]"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
              Contact
            </h3>
            <ul className="space-y-3.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6049]" />
                <span>+880 1711-004820</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6049]" />
                <span>concierge@wedplan.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6049]" />
                <span>House 24, Road 11, Banani, Dhaka 1213</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Subtle Watermark & Copyright */}
        <div className="border-t border-border py-8">
          <div className="flex flex-col items-center justify-between gap-4 text-xs text-muted-foreground sm:flex-row">
            <p>&copy; {new Date().getFullYear()} WedPlan. All rights reserved.</p>
            <p>Crafted for serene, memorable wedding planning.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
