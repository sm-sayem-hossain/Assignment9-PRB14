"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CategoryMorphShowcase } from "@/components/home/category-morph-showcase";
import { HeroCurvedGallery } from "@/components/home/hero-curved-gallery";
import DomeGallery from "@/components/DomeGallery";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ServiceCard } from "@/components/shared/service-card";
import AnimatedContent from "@/components/motion/animated-content";
import { EditorialReveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import {
  HERO_FEATURES,
  HOW_IT_WORKS_STEPS,
  SEED_SERVICES,
} from "@/data/wedding-data";
import type { WeddingService } from "@/types";

export default function HomePage() {
  const [featuredServices, setFeaturedServices] = useState<WeddingService[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [platformStats, setPlatformStats] = useState<{
    vendors: number;
    services: number;
    bookings: number;
  } | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      try {
        const [srvRes, statsRes] = await Promise.all([
          apiRequest<{ services: WeddingService[] }>("/api/services?limit=6"),
          apiRequest<{ vendors: number; services: number; bookings: number }>(
            "/api/stats"
          ).catch(() => null),
        ]);
        if (active && statsRes) {
          setPlatformStats(statsRes);
        }
        if (
          active &&
          Array.isArray(srvRes?.services) &&
          srvRes.services.length > 0
        ) {
          const visible = srvRes.services.filter(
            (s) => s.status === "approved" && s.isActive !== false
          );
          setFeaturedServices(
            visible.length > 0 ? visible.slice(0, 6) : SEED_SERVICES.slice(0, 6)
          );
          return;
        }
        if (active) setFeaturedServices(SEED_SERVICES.slice(0, 6));
      } catch {
        if (active) setFeaturedServices(SEED_SERVICES.slice(0, 6));
      } finally {
        if (active) {
          setLoadingServices(false);
          setLoadingStats(false);
        }
      }
    }
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* Hero — Centered Editorial + 3D Curved Perspective Gallery */}
        <section className="relative overflow-hidden bg-background pb-10 pt-2 lg:pb-14 lg:pt-4">
          {/* Soft ambient background */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(55% 45% at 50% 18%, rgba(91,96,73,0.08) 0%, rgba(91,96,73,0) 70%), radial-gradient(45% 40% at 50% 85%, rgba(215,226,200,0.22) 0%, rgba(215,226,200,0) 70%)",
            }}
          />

          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-4xl font-light leading-[1.06] tracking-tight text-foreground sm:text-6xl lg:text-[4.5rem]"
            >
              One platform.
              <br />
              Every{" "}
              <span className="italic font-normal text-primary">
                wedding detail.
              </span>
            </motion.h1>
          </div>

          {/* 3D Curved Perspective Carousel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 -mt-4 sm:-mt-12"
          >
            <HeroCurvedGallery />
          </motion.div>

          {/* Centered Subtitle + Dark Action Bar + Live Stats */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto -mt-10 max-w-2xl px-4 text-center sm:-mt-24 sm:px-6"
          >
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Discover vetted photographers, venues, decorators and more.
              Compare proposals, book with confidence and plan every detail in
              one calm place.
            </p>

            <div className="mx-auto mt-4 inline-flex max-w-full items-center gap-2.5 rounded-2xl bg-[#181B19] p-1.5 pl-4 shadow-[0_22px_50px_-20px_rgba(24,27,25,0.45)] sm:gap-4 sm:pl-6">
              <Link
                href="/services"
                className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:text-[#D7E2C8] sm:text-xs sm:tracking-[0.18em]"
              >
                Explore Services
              </Link>
              <Link
                href="#how-it-works"
                className="group relative inline-flex items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-xl bg-white px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#181B19] sm:gap-2 sm:px-4 sm:text-xs sm:tracking-[0.15em]"
              >
                <span className="absolute -inset-[1px] translate-x-full bg-[#5B6049] transition-transform duration-300 ease-out group-hover:translate-x-0" />
                <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
                  How it works
                </span>
                <ArrowRight className="relative z-10 h-3.5 w-3.5 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
              </Link>
            </div>

            <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-3 pt-1 sm:gap-6">
              {[
                {
                  value: platformStats ? String(platformStats.vendors) : "0",
                  label: "Vendors",
                },
                {
                  value: platformStats ? String(platformStats.services) : "0",
                  label: "Services",
                },
                {
                  value: platformStats ? String(platformStats.bookings) : "0",
                  label: "Bookings",
                },
              ].map((stat, idx) => (
                <div key={stat.label}>
                  {loadingStats ? (
                    <Skeleton className="mx-auto h-8 w-10 rounded-md bg-[#E4E7DF]" />
                  ) : (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="font-serif text-2xl font-medium text-foreground sm:text-3xl"
                    >
                      {stat.value}
                    </motion.p>
                  )}
                  <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Feature bar */}
          <div className="relative z-10 mx-auto mt-10 max-w-6xl px-4 sm:mt-14 sm:px-6 lg:px-10">
            <AnimatedContent
              distance={45}
              direction="vertical"
              duration={0.75}
              ease="power3.out"
              stagger={0.08}
              threshold={0.1}
              className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl border border-border bg-card px-3 py-6 shadow-[0_26px_60px_-32px_rgba(30,27,24,0.22)] sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-border sm:px-4 sm:py-8"
            >
              {HERO_FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="flex flex-col items-center gap-2.5 px-4 text-center"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10">
                    <feature.icon
                      className="h-5 w-5 text-primary"
                      strokeWidth={1.4}
                    />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
                    {feature.title}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    {feature.subtitle}
                  </p>
                </div>
              ))}
            </AnimatedContent>
          </div>
        </section>

        {/* Dynamic Section 2: Wedding Service Categories (Editorial Photographic Grid) */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
          <EditorialReveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-primary">
                Our Craft
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light tracking-tight text-foreground sm:text-5xl">
                Bespoke services for a{" "}
                <span className="italic font-normal text-primary">
                  refined day
                </span>
              </h2>
            </div>
            <Link
              href="/services"
              className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-foreground/80 transition-colors hover:text-primary"
            >
              <span>View all categories</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </EditorialReveal>

          <CategoryMorphShowcase />
        </section>

        {/* Dynamic Section 1: Featured Wedding Services */}
        <section className="bg-cream py-16 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <EditorialReveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-primary">
                  Featured Selection
                </p>
                <h2 className="mt-3 font-serif text-4xl font-light tracking-tight text-foreground sm:text-5xl">
                  Curated wedding{" "}
                  <span className="italic font-normal text-primary">
                    offerings
                  </span>
                </h2>
              </div>
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-11 rounded-full border-foreground/20 bg-transparent px-7 text-xs font-medium uppercase tracking-[0.16em] hover:border-primary hover:bg-transparent hover:text-primary"
                )}
              >
                Browse All Services
              </Link>
            </EditorialReveal>

            {loadingServices ? (
              <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl bg-card p-4"
                  >
                    <Skeleton className="aspect-[5/4] w-full rounded-xl" />
                    <Skeleton className="mt-4 h-3 w-28" />
                    <Skeleton className="mt-3 h-7 w-3/4" />
                    <Skeleton className="mt-4 h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <AnimatedContent
                distance={70}
                direction="vertical"
                duration={0.8}
                ease="power3.out"
                stagger={0.08}
                threshold={0.1}
                className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
              >
                {featuredServices.map((service) => (
                  <div key={service._id}>
                    <ServiceCard service={service} />
                  </div>
                ))}
              </AnimatedContent>
            )}
          </div>
        </section>

        {/* Gallery Section — Sticky Curtain Base */}
        <section className="sticky top-0 z-0 h-[76vh] min-h-[480px] w-full overflow-hidden sm:h-screen lg:h-[110vh] lg:min-h-[780px]">
          <DomeGallery
            fit={0.72}
            minRadius={540}
            maxVerticalRotationDeg={0}
            segments={34}
            dragDampening={2}
            overlayBlurColor="#ECEFE9"
          />
        </section>

        {/* Additional Section: How WedPlan Works (Deep Botanical Emerald Contrast) */}
        <section
          id="how-it-works"
          className="relative z-10 bg-[#1E352D] py-16 text-white sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <EditorialReveal className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#D7E2C8]">
                The Planning Journey
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light tracking-tight text-white sm:text-5xl">
                How{" "}
                <span className="italic font-normal text-[#D7E2C8]">
                  WedPlan
                </span>{" "}
                works
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
                Three calm steps from discovering creative partners to confirming
                your wedding schedule.
              </p>
            </EditorialReveal>

            <AnimatedContent
              distance={70}
              direction="vertical"
              duration={0.8}
              ease="power3.out"
              stagger={0.08}
              threshold={0.1}
              className="mt-16 grid gap-10 md:grid-cols-3"
            >
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="border-t border-white/15 pt-8"
                >
                  <span className="font-serif text-5xl font-light italic text-[#D7E2C8]">
                    {item.step}
                  </span>
                  <h3 className="mt-5 font-serif text-2xl font-normal text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/75">
                    {item.description}
                  </p>
                </div>
              ))}
            </AnimatedContent>

            <EditorialReveal delay={0.15} className="mt-14 text-center">
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-[#D7E2C8] px-8 text-xs font-semibold uppercase tracking-[0.18em] text-[#1E352D] shadow-none"
                )}
              >
                <span className="absolute -inset-[1px] translate-x-full bg-[#5B6049] transition-transform duration-300 ease-out group-hover:translate-x-0" />
                <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
                  Start Exploring Services
                </span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
              </Link>
            </EditorialReveal>
          </div>
        </section>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
