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
        {/* Hero Banner Section — Centered Arched Editorial Frame */}
        <section className="relative overflow-hidden bg-background px-4 pb-16 pt-8 sm:px-6 lg:px-10 lg:pb-24 lg:pt-10">
          <div className="relative mx-auto max-w-5xl">
            {/* Arched Invitation Frame */}
            <div className="relative overflow-hidden rounded-t-[140px] rounded-b-[48px] bg-[#F4F0E8] px-6 pb-48 pt-16 text-center shadow-[0_24px_70px_-30px_rgba(45,36,38,0.14)] sm:rounded-t-[200px] sm:px-12 sm:pb-56 sm:pt-20">
              {/* Scenic Garden Background fading softly into the lower half */}
              <div className="pointer-events-none absolute inset-0">
                <Image
                  src="/images/hero-wedding.jpg"
                  alt="Romantic wedding ceremony in a sunlit garden"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  className="object-cover object-bottom opacity-80"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, #F4F0E8 0%, rgba(244,240,232,0.96) 36%, rgba(244,240,232,0.68) 62%, rgba(244,240,232,0.18) 100%)",
                  }}
                />
              </div>

              {/* Centered Editorial Copy */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 mx-auto max-w-2xl"
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-muted-foreground">
                  Curated Wedding Collective
                </p>
                <h1 className="mt-4 font-serif text-5xl font-normal leading-[1.08] tracking-tight text-foreground sm:text-6xl lg:text-[4.25rem]">
                  Every love story deserves a{" "}
                  <span className="italic text-primary">timeless</span>{" "}
                  celebration
                </h1>
                <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Discover heritage venues, editorial photographers, bespoke
                  florists, and culinary artisans for your wedding day.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href="/services"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "inline-flex h-11 items-center gap-2 rounded-full bg-[#5B6049] px-7 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] shadow-none hover:bg-[#4B503B]"
                    )}
                  >
                    <span>Explore Wedding Services</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/sign-up"
                    className="inline-flex h-11 items-center px-4 text-xs font-medium uppercase tracking-[0.16em] text-foreground/80 transition-colors hover:text-primary"
                  >
                    Join as a Vendor
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Bottom-Left Blush Orchid Cluster */}
            <div className="pointer-events-none absolute -bottom-8 -left-6 z-20 w-44 sm:-bottom-10 sm:-left-10 sm:w-64 lg:w-72">
              <Image
                src="/images/orchid-corner.jpg"
                alt=""
                width={400}
                height={400}
                className="h-auto w-full select-none mix-blend-multiply"
              />
            </div>

            {/* Bottom-Right Mirrored Blush Orchid Cluster */}
            <div className="pointer-events-none absolute -bottom-8 -right-6 z-20 w-44 sm:-bottom-10 sm:-right-10 sm:w-64 lg:w-72">
              <Image
                src="/images/orchid-corner.jpg"
                alt=""
                width={400}
                height={400}
                className="h-auto w-full -scale-x-100 select-none mix-blend-multiply"
              />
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
