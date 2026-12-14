"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Star } from "lucide-react";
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
  CATEGORY_DETAILS,
  HERO_FEATURES,
  HOW_IT_WORKS_STEPS,
  SEED_SERVICES,
  WHY_CHOOSE_POINTS,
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
        {/* Hero — Premium Editorial Split */}
        <section className="relative overflow-hidden bg-background">
          {/* Soft ambient background */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(60% 50% at 85% 20%, rgba(91,96,73,0.08) 0%, rgba(91,96,73,0) 70%), radial-gradient(50% 40% at 0% 100%, rgba(215,226,200,0.30) 0%, rgba(215,226,200,0) 70%)",
            }}
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-24 pt-12 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:pb-32 lg:pt-20">
            {/* Left: Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-primary/60" />
                <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-primary">
                  Wedding Planning Platform
                </p>
              </div>

              <h1 className="mt-7 font-serif text-5xl font-light leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-[5.25rem]">
                Your wedding,
                <br />
                curated with{" "}
                <span className="italic text-primary">grace.</span>
              </h1>

              <p className="mt-7 max-w-md text-base leading-relaxed text-muted-foreground">
                Discover vetted photographers, venues, decorators and more.
                Compare proposals, book with confidence and plan every detail in
                one calm place.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/services"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "group inline-flex h-12 items-center gap-2 rounded-full bg-[#1E352D] px-8 text-xs font-medium uppercase tracking-[0.18em] text-white shadow-[0_14px_32px_-14px_rgba(30,53,45,0.55)] transition-colors hover:bg-[#5B6049]"
                  )}
                >
                  <span>Explore Services</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex h-12 items-center rounded-full border border-foreground/20 px-8 text-xs font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  How it works
                </Link>
              </div>

              {/* Stats */}
              <div className="mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-foreground/10 pt-8">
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
                      <Skeleton className="h-9 w-12 rounded-md bg-[#E4E7DF]" />
                    ) : (
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="font-serif text-3xl font-medium text-foreground"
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

            {/* Right: Image composition */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto h-[520px] w-full max-w-xl sm:h-[620px] lg:col-span-6 lg:max-w-none"
            >
              {/* Offset arch outline */}
              <div className="absolute right-0 top-0 h-[88%] w-[78%] translate-x-3 translate-y-3 rounded-t-[999px] rounded-b-2xl border border-primary/35" />

              {/* Main arch image */}
              <div className="absolute right-0 top-0 h-[88%] w-[78%] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-muted shadow-[0_30px_70px_-30px_rgba(30,27,24,0.4)]">
                <Image
                  src="/images/hero-wedding.jpg"
                  alt="Romantic wedding ceremony in a sunlit garden"
                  fill
                  priority
                  sizes="(max-width: 1024px) 80vw, 560px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
              </div>

              {/* Secondary overlapping image */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-0 left-0 aspect-[4/5] w-[42%] overflow-hidden rounded-2xl border-[6px] border-background bg-muted shadow-[0_24px_50px_-20px_rgba(30,27,24,0.4)]"
              >
                <Image
                  src="/images/why-choose.jpg"
                  alt="Elegant wedding reception decor"
                  fill
                  sizes="(max-width: 1024px) 40vw, 240px"
                  className="object-cover"
                />
              </motion.div>

              {/* Floating rating card */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 top-12 rounded-2xl border border-white/70 bg-white/85 px-5 py-4 shadow-[0_20px_40px_-20px_rgba(30,27,24,0.28)] backdrop-blur-md sm:left-[-1.5rem]"
              >
                <div className="flex items-center gap-1 text-[#C59B47]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-2 font-serif text-lg leading-tight text-foreground">
                  Loved by couples
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Trusted wedding vendors
                </p>
              </motion.div>
            </motion.div>
          </div>

          {/* Floating feature bar */}
          <div className="relative z-10 mx-auto -mt-12 max-w-6xl px-6 pb-16 lg:-mt-16 lg:px-10">
            <AnimatedContent
              distance={45}
              direction="vertical"
              duration={0.75}
              ease="power3.out"
              stagger={0.08}
              threshold={0.1}
              className="grid grid-cols-2 gap-y-8 rounded-2xl border border-border bg-card px-4 py-8 shadow-[0_26px_60px_-32px_rgba(30,27,24,0.22)] sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-border"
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
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-28">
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

          <AnimatedContent
            distance={70}
            direction="vertical"
            duration={0.8}
            ease="power3.out"
            stagger={0.08}
            threshold={0.1}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {CATEGORY_DETAILS.map((cat) => (
              <div key={cat.title}>
                <Link
                  href={`/services?category=${encodeURIComponent(cat.title)}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-muted"
                >
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B18]/85 via-[#1E1B18]/25 to-transparent transition-opacity duration-500" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-7 text-white">
                    <div>
                      <h3 className="font-serif text-[1.65rem] font-normal leading-tight text-white">
                        {cat.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                        {cat.subtitle}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-all duration-300 group-hover:bg-primary group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </AnimatedContent>
        </section>

        {/* Dynamic Section 1: Featured Wedding Services */}
        <section className="bg-cream py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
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

        {/* Required Section: Why Choose WedPlan? (Modern Editorial Bento) */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-28">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            {/* Left: Editorial Intro + Botanical Image */}
            <EditorialReveal className="lg:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-primary">
                Why Choose WedPlan
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light leading-[1.12] tracking-tight text-foreground sm:text-5xl">
                Excellence at the{" "}
                <span className="italic font-normal text-primary">heart</span>{" "}
                of your celebration
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Thoughtfully vetted vendors, transparent proposals, and calm
                coordination from first inquiry to wedding day.
              </p>

              <div className="relative mt-8 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
                <Image
                  src="/images/cat-decoration.jpg"
                  alt="Curated bridal floral centerpiece and silk ribbon bouquet"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </EditorialReveal>

            {/* Right: 2x2 Clean Tonal Pillars */}
            <AnimatedContent
              distance={65}
              direction="vertical"
              duration={0.8}
              ease="power3.out"
              stagger={0.08}
              threshold={0.1}
              className="grid gap-6 sm:grid-cols-2 lg:col-span-7 lg:pt-4"
            >
              {WHY_CHOOSE_POINTS.map((item, idx) => (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-2xl bg-[#F7F8F6] p-8 transition-colors duration-300 hover:bg-[#EFF2EC]"
                >
                  <span className="font-serif text-4xl font-light italic text-[#5B6049]">
                    0{idx + 1}
                  </span>
                  <div className="mt-8">
                    <h3 className="font-serif text-2xl font-medium text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </AnimatedContent>
          </div>
        </section>

        {/* Additional Section: How WedPlan Works (Deep Botanical Emerald Contrast) */}
        <section
          id="how-it-works"
          className="bg-[#1E352D] py-24 text-white lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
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
                  "inline-flex h-12 items-center gap-2 rounded-full bg-[#D7E2C8] px-8 text-xs font-semibold uppercase tracking-[0.18em] text-[#1E352D] shadow-none transition-colors hover:bg-white"
                )}
              >
                <span>Start Exploring Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </EditorialReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
