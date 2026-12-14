"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CATEGORY_DETAILS } from "@/data/wedding-data";
import { cn } from "@/lib/utils";

export function CategoryMorphShowcase() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <>
      {/* Desktop Horizontal Expanding Morph Cards */}
      <div className="mt-12 hidden h-[470px] gap-3.5 lg:flex">
        {CATEGORY_DETAILS.map((cat, idx) => {
          const isExpanded = activeIndex === idx;
          return (
            <Link
              key={cat.title}
              href={`/services?category=${encodeURIComponent(cat.title)}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              className={cn(
                "group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#E4E8E0] bg-white transition-[flex-grow,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isExpanded
                  ? "flex-[3.2] border-[#C9D1C3] shadow-[0_24px_60px_-28px_rgba(30,53,45,0.22)]"
                  : "flex-[1] hover:border-[#D5DCD0]"
              )}
            >
              {/* Soft Botanical Tint Wash at Bottom */}
              <div
                className={cn(
                  "pointer-events-none absolute inset-x-0 bottom-0 h-[58%] transition-opacity duration-700",
                  isExpanded ? "opacity-100" : "opacity-65"
                )}
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(236,240,233,0.75) 55%, rgba(218,226,212,0.95) 100%)",
                }}
              />

              {/* Top Editorial Text & Link Zone */}
              <div className="relative z-10 p-6 pb-3">
                <span className="font-serif text-sm font-semibold italic text-[#5B6049]">
                  0{idx + 1}
                </span>

                <h3
                  className={cn(
                    "mt-2 font-serif font-semibold leading-snug text-[#181B19] transition-all duration-500",
                    isExpanded ? "text-[1.75rem]" : "text-lg"
                  )}
                >
                  {cat.title}
                </h3>

                <div
                  className={cn(
                    "overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isExpanded
                      ? "mt-2.5 max-h-32 opacity-100"
                      : "mt-0 max-h-0 opacity-0"
                  )}
                >
                  <p className="max-w-sm text-sm leading-relaxed text-[#646A66]">
                    {cat.subtitle}
                  </p>
                  <span className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1E352D]">
                    <span>Explore Category</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>

              {/* Bottom Framed Photography Zone */}
              <div
                className={cn(
                  "relative z-10 mt-auto transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isExpanded ? "px-6 pb-6 pt-2" : "px-3 pb-3 pt-2"
                )}
              >
                <div
                  className={cn(
                    "relative w-full overflow-hidden rounded-2xl bg-[#ECEFE9] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isExpanded
                      ? "h-56 shadow-[0_14px_34px_-16px_rgba(24,27,25,0.28)]"
                      : "h-44 opacity-80"
                  )}
                >
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 1280px) 45vw, 520px"
                    className={cn(
                      "object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isExpanded
                        ? "scale-100 blur-0"
                        : "scale-105 blur-[1px] saturate-75"
                    )}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Tablet & Mobile Grid Fallback */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:hidden">
        {CATEGORY_DETAILS.map((cat, idx) => (
          <Link
            key={cat.title}
            href={`/services?category=${encodeURIComponent(cat.title)}`}
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E4E8E0] bg-white p-6"
          >
            <div>
              <span className="font-serif text-sm font-semibold italic text-[#5B6049]">
                0{idx + 1}
              </span>
              <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#181B19]">
                {cat.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#646A66]">
                {cat.subtitle}
              </p>
            </div>
            <div className="relative mt-5 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted">
              <Image
                src={cat.image}
                alt={cat.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
