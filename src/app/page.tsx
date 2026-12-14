"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ServiceCard } from "@/components/shared/service-card";
import {
  EditorialReveal,
  StaggerCard,
  StaggerGrid,
} from "@/components/motion/reveal";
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

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      try {
        const res = await apiRequest<{ services: WeddingService[] }>(
          "/api/services?limit=6"
        );
        if (active && Array.isArray(res?.services) && res.services.length > 0) {
          const visible = res.services.filter(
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
        if (active) setLoadingServices(false);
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
        {/* Hero Banner Section — Invitation-Style Arched Card */}
        <section className="relative overflow-hidden bg-background px-4 pb-10 pt-8 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">
          <div className="relative mx-auto max-w-5xl">
            {/* Scalloped Invitation Frame + Orchid Corners */}
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <defs>
                <clipPath
                  id="wedplan-scalloped-frame"
                  clipPathUnits="objectBoundingBox"
                >
                  <path d="M 0.04,0.08 C 0.04,0.035 0.09,0.03 0.19,0.03 C 0.30,0.03 0.38,0.005 0.5,0.002 C 0.62,0.005 0.70,0.03 0.81,0.03 C 0.91,0.03 0.96,0.035 0.96,0.08 L 0.992,0.14 C 0.998,0.16 0.999,0.20 0.999,0.28 L 0.999,0.88 C 0.999,0.94 0.97,0.97 0.90,0.975 C 0.75,0.985 0.62,0.955 0.5,0.955 C 0.38,0.955 0.25,0.985 0.10,0.975 C 0.03,0.97 0.001,0.94 0.001,0.88 L 0.001,0.28 C 0.001,0.20 0.002,0.16 0.008,0.14 Z" />
                </clipPath>
              </defs>
            </svg>

            <div className="relative">
              <div
                className="relative overflow-hidden bg-[#F4F0E8] px-6 pb-32 pt-14 text-center sm:px-12 sm:pb-40 sm:pt-16"
                style={{ clipPath: "url(#wedplan-scalloped-frame)" }}
              >
                {/* Scenic Garden Background */}
                <div className="pointer-events-none absolute inset-0">
                  <Image
                    src="/images/hero-wedding.jpg"
                    alt="Romantic wedding ceremony in a sunlit garden"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    className="object-cover object-[center_80%]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, #F4F0E8 0%, #F4F0E8 38%, rgba(244,240,232,0.78) 54%, rgba(244,240,232,0.18) 76%, rgba(244,240,232,0.02) 100%)",
                    }}
                  />
                </div>

                {/* Left Stacked Editorial Caps */}
                <div className="pointer-events-none absolute left-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-start gap-1 lg:flex xl:left-8">
                  {["Beautiful", "People", "Beautiful", "Places", "Brighter", "Together"].map(
                    (word, idx) => (
                      <span
                        key={`${word}-${idx}`}
                        className="text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/55"
                      >
                        {word}
                      </span>
                    )
                  )}
                </div>

                {/* Right Handwritten Script */}
                <div className="pointer-events-none absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 rotate-3 lg:block xl:right-8">
                  <p className="font-script text-4xl leading-tight text-sage">
                    Good People
                    <br />
                    Brighter Days
                  </p>
                </div>

                {/* Centered Invitation Copy */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 mx-auto max-w-2xl"
                >
                  <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-muted-foreground">
                    Together with Great Joy
                  </p>
                  <p className="mt-5 text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
                    Curated for your wedding day
                  </p>
                  <h1 className="mt-5 font-serif text-6xl font-normal leading-[1.02] tracking-tight text-foreground sm:text-7xl lg:text-8xl">
                    Wed<span className="italic text-primary">Plan</span>
                  </h1>
                  <p className="mt-6 text-xs font-medium uppercase tracking-[0.3em] text-foreground/75">
                    Discover · Plan · Celebrate
                  </p>
                  <div className="mx-auto mt-5 h-px w-14 bg-foreground/30" />
                  <p className="mt-5 text-xs font-medium uppercase tracking-[0.3em] text-foreground/75">
                    A Wedding Planning Platform
                  </p>
                  <div className="mt-9 flex justify-center">
                    <Link
                      href="/services"
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "inline-flex h-11 items-center gap-2 rounded-full bg-[#5B6049] px-8 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] shadow-none hover:bg-[#4B503B]"
                      )}
                    >
                      <span>Explore Wedding Services</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </div>

              {/* Bottom-Left Blush Orchid Cluster */}
              <div className="pointer-events-none absolute -bottom-10 -left-6 z-20 w-52 sm:-bottom-12 sm:-left-12 sm:w-72 lg:w-80">
                <Image
                  src="/images/orchid-corner.png"
                  alt=""
                  width={400}
                  height={400}
                  className="h-auto w-full select-none"
                />
              </div>

              {/* Bottom-Right Mirrored Blush Orchid Cluster */}
              <div className="pointer-events-none absolute -bottom-10 -right-6 z-20 w-52 sm:-bottom-12 sm:-right-12 sm:w-72 lg:w-80">
                <Image
                  src="/images/orchid-corner.png"
                  alt=""
                  width={400}
                  height={400}
                  className="h-auto w-full -scale-x-100 select-none"
                />
              </div>
            </div>

            {/* Feature Strip */}
            <div className="relative z-20 mt-10 grid grid-cols-2 gap-y-8 rounded-2xl border border-[#EAE2D7] bg-white/75 px-6 py-8 backdrop-blur-sm sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#EAE2D7] sm:px-2">
              {HERO_FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="flex flex-col items-center gap-3 px-4 text-center"
                >
                  <feature.icon
                    className="h-6 w-6 text-primary"
                    strokeWidth={1.25}
                  />
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                    {feature.title}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    {feature.subtitle}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dynamic Section 2: Wedding Service Categories */}
        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
          <EditorialReveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
                Our Craft
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
                Bespoke services for a{" "}
                <span className="italic font-normal text-primary">
                  refined day
                </span>
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              <span>View all categories</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </EditorialReveal>

          <StaggerGrid className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_DETAILS.map((cat) => (
              <StaggerCard key={cat.title}>
                <Link
                  href={`/services?category=${encodeURIComponent(cat.title)}`}
                  className="group block overflow-hidden rounded-lg bg-card transition-shadow duration-300 hover:shadow-[0_14px_40px_-14px_rgba(45,36,38,0.12)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-serif text-2xl font-medium text-foreground transition-colors group-hover:text-primary">
                      {cat.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {cat.subtitle}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-primary">
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </section>

        {/* Dynamic Section 1: Featured Wedding Services */}
        <section className="bg-cream py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <EditorialReveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
                  Featured Selection
                </p>
                <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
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
                  "h-10 rounded-md bg-transparent px-5 text-sm font-medium hover:bg-card"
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
                    className="overflow-hidden rounded-lg bg-card p-4"
                  >
                    <Skeleton className="aspect-[4/3] w-full rounded-md" />
                    <Skeleton className="mt-4 h-3 w-28" />
                    <Skeleton className="mt-3 h-7 w-3/4" />
                    <Skeleton className="mt-4 h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <StaggerGrid className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {featuredServices.map((service) => (
                  <StaggerCard key={service._id}>
                    <ServiceCard service={service} />
                  </StaggerCard>
                ))}
              </StaggerGrid>
            )}
          </div>
        </section>

        {/* Required Section: Why Choose WedPlan? */}
        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Editorial Visual Panel */}
            <EditorialReveal className="relative lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
                <Image
                  src="/images/why-choose.jpg"
                  alt="Outdoor wedding reception venue arranged with florals"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-plum/60 via-transparent to-transparent" />
              </div>
              <div className="mt-6 rounded-lg bg-primary p-8 text-primary-foreground lg:absolute lg:-bottom-6 lg:right-6 lg:mt-0 lg:max-w-sm">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-primary-foreground/80">
                  Why Choose WedPlan
                </p>
                <h3 className="mt-2 font-serif text-3xl font-medium leading-snug">
                  Excellence at the heart of your celebration
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-primary-foreground/90">
                  Thoughtfully vetted vendors, transparent proposals, and calm
                  coordination from first inquiry to wedding day.
                </p>
              </div>
            </EditorialReveal>

            {/* Four Clean Editorial Pillars */}
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6 lg:pl-6">
              {WHY_CHOOSE_POINTS.map((item, idx) => (
                <EditorialReveal
                  key={item.title}
                  delay={idx * 0.08}
                  className="rounded-lg bg-card p-7"
                >
                  <span className="font-serif text-3xl italic text-primary">
                    0{idx + 1}
                  </span>
                  <h4 className="mt-3 font-serif text-2xl font-medium text-foreground">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Additional Section: How WedPlan Works (Sage Accent inspired by reference video) */}
        <section className="bg-sage py-20 text-[#FAF7F2] lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <EditorialReveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#E6E9DF]">
                The Planning Journey
              </p>
              <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-white sm:text-5xl">
                How{" "}
                <span className="italic font-normal text-[#F3E7DD]">
                  WedPlan
                </span>{" "}
                works
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#E9EDE3] sm:text-base">
                Three calm steps from discovering creative partners to confirming
                your wedding schedule.
              </p>
            </EditorialReveal>

            <StaggerGrid className="mt-14 grid gap-8 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <StaggerCard
                  key={item.step}
                  className="rounded-lg bg-white/10 p-8 backdrop-blur-sm"
                >
                  <span className="font-serif text-4xl italic text-[#F3E7DD]">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl font-medium text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#E9EDE3]">
                    {item.description}
                  </p>
                </StaggerCard>
              ))}
            </StaggerGrid>

            <EditorialReveal delay={0.15} className="mt-12 text-center">
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 rounded-md bg-[#FAF7F2] px-8 text-sm font-medium text-foreground shadow-none hover:bg-white"
                )}
              >
                Start Exploring Services
              </Link>
            </EditorialReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
