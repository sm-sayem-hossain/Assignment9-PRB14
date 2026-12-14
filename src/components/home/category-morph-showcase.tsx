"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_DETAILS } from "@/data/wedding-data";
import { cn } from "@/lib/utils";

export function CategoryMorphShowcase() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <>
      {/* Desktop Horizontal Expanding Morph Cards */}
      <div className="mt-12 hidden h-[460px] gap-3.5 lg:flex">
        {CATEGORY_DETAILS.map((cat, idx) => {
          const isExpanded = activeIndex === idx;
          return (
            <Link
              key={cat.title}
              href={`/services?category=${encodeURIComponent(cat.title)}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              className={cn(
                "group relative flex h-full overflow-hidden rounded-2xl bg-muted transition-[flex-grow,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isExpanded
                  ? "flex-[3.4] shadow-[0_28px_60px_-28px_rgba(24,27,25,0.38)]"
                  : "flex-[1]"
              )}
            >
              <Image
                src={cat.image}
                alt={cat.title}
                fill
                sizes="(max-width: 1280px) 45vw, 560px"
                className={cn(
                  "object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isExpanded
                    ? "scale-100 blur-0 brightness-100"
                    : "scale-110 blur-[3px] brightness-[0.52] saturate-75"
                )}
              />

              <div
                className={cn(
                  "absolute inset-0 transition-opacity duration-700",
                  isExpanded
                    ? "bg-gradient-to-t from-[#181B19]/88 via-[#181B19]/28 to-transparent opacity-100"
                    : "bg-gradient-to-t from-[#181B19]/95 via-[#181B19]/60 to-[#181B19]/35 opacity-100"
                )}
              />

              {/* Top Index */}
              <div className="absolute left-6 top-6 z-10">
                <span className="font-serif text-lg font-semibold italic text-white/90">
                  0{idx + 1}
                </span>
              </div>

              {/* Bottom Content */}
              <div className="relative z-10 mt-auto flex w-full items-end justify-between gap-4 p-7 text-white">
                <div className="min-w-0">
                  <h3
                    className={cn(
                      "font-serif font-semibold leading-tight text-white drop-shadow-sm transition-all duration-500",
                      isExpanded ? "text-3xl" : "text-xl"
                    )}
                  >
                    {cat.title}
                  </h3>

                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isExpanded
                        ? "mt-2.5 max-h-24 opacity-100"
                        : "mt-0 max-h-0 opacity-0"
                    )}
                  >
                    <p className="max-w-md text-sm leading-relaxed text-white/85">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-500",
                    isExpanded
                      ? "bg-[#D7E2C8] text-[#1E352D] opacity-100 scale-100"
                      : "bg-white/15 text-white opacity-0 scale-75"
                  )}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Tablet & Mobile Grid Fallback */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:hidden">
        {CATEGORY_DETAILS.map((cat) => (
          <Link
            key={cat.title}
            href={`/services?category=${encodeURIComponent(cat.title)}`}
            className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-muted"
          >
            <Image
              src={cat.image}
              alt={cat.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#181B19]/85 via-[#181B19]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
              <div>
                <h3 className="font-serif text-2xl font-normal leading-tight text-white">
                  {cat.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-white/80">
                  {cat.subtitle}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
