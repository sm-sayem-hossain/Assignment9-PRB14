"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CATEGORY_DETAILS } from "@/data/wedding-data";
import { cn } from "@/lib/utils";

const CARD_GRADIENTS = [
  "linear-gradient(125deg, rgba(247,225,205,0.95) 0%, rgba(226,184,158,0.88) 35%, rgba(240,214,194,0.9) 68%, rgba(206,168,146,0.92) 100%)",
  "linear-gradient(125deg, rgba(222,238,219,0.95) 0%, rgba(176,208,178,0.88) 35%, rgba(232,242,226,0.9) 68%, rgba(154,190,162,0.92) 100%)",
  "linear-gradient(125deg, rgba(248,224,226,0.95) 0%, rgba(228,182,188,0.88) 35%, rgba(245,216,214,0.9) 68%, rgba(208,166,174,0.92) 100%)",
  "linear-gradient(125deg, rgba(246,236,210,0.95) 0%, rgba(224,202,158,0.88) 35%, rgba(242,228,196,0.9) 68%, rgba(202,182,140,0.92) 100%)",
  "linear-gradient(125deg, rgba(246,222,234,0.95) 0%, rgba(224,180,202,0.88) 35%, rgba(242,212,226,0.9) 68%, rgba(202,162,186,0.92) 100%)",
  "linear-gradient(125deg, rgba(242,234,214,0.95) 0%, rgba(214,198,164,0.88) 35%, rgba(236,226,204,0.9) 68%, rgba(192,176,144,0.92) 100%)",
];

export function CategoryMorphShowcase() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <>
      {/* Desktop Horizontal Expanding Morph Cards */}
      <div className="mt-12 hidden h-[450px] gap-3 lg:flex">
        {CATEGORY_DETAILS.map((cat, idx) => {
          const isExpanded = activeIndex === idx;
          const gradient = CARD_GRADIENTS[idx % CARD_GRADIENTS.length];

          return (
            <Link
              key={cat.title}
              href={`/services?category=${encodeURIComponent(cat.title)}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              className={cn(
                "group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white transition-[flex-grow,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isExpanded
                  ? "flex-[2.2] border-[#C9D1C3] shadow-[0_24px_60px_-28px_rgba(30,53,45,0.2)]"
                  : "flex-[1] border-[#E4E8E0]"
              )}
            >
              {/* Collapsed Full-Card Blurred Photo Layer */}
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isExpanded ? "opacity-0" : "opacity-100"
                )}
              >
                <Image
                  src={cat.image}
                  alt=""
                  fill
                  sizes="220px"
                  className="scale-110 object-cover blur-[3px] brightness-[0.52]"
                />
                <div className="absolute inset-0 bg-[#181B19]/45" />
              </div>

              {/* Expanded Bottom Shifting Gradient Wash */}
              <div
                className={cn(
                  "pointer-events-none absolute inset-x-0 bottom-0 h-[65%] transition-opacity duration-700",
                  isExpanded ? "opacity-100" : "opacity-0"
                )}
                style={{
                  backgroundImage: gradient,
                  backgroundSize: "260% 260%",
                  animation: "gradientShift 5.5s ease-in-out infinite",
                  maskImage:
                    "linear-gradient(to bottom, transparent 0%, black 42%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, transparent 0%, black 42%)",
                }}
              />

              {/* Collapsed Centered Label */}
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center transition-all duration-500",
                  isExpanded ? "scale-95 opacity-0" : "scale-100 opacity-100"
                )}
              >
                <span className="font-serif text-sm font-semibold italic text-white/80">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-white drop-shadow-sm">
                  {cat.title}
                </h3>
              </div>

              {/* Expanded Top Text + Bottom Framed Image */}
              <div
                className={cn(
                  "relative z-10 flex h-full flex-col justify-between p-6 transition-all duration-500",
                  isExpanded
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-2 opacity-0"
                )}
              >
                <div>
                  <span className="font-serif text-sm font-semibold italic text-[#5B6049]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-1.5 font-serif text-[1.65rem] font-semibold leading-snug text-[#181B19]">
                    {cat.title}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#646A66]">
                    {cat.subtitle}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1E352D] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-sm transition-all duration-300 group-hover:bg-[#5B6049] group-hover:shadow-md">
                    <span>Explore Category</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>

                <div className="relative mt-4 h-52 w-full overflow-hidden rounded-2xl bg-[#ECEFE9] shadow-[0_14px_34px_-16px_rgba(24,27,25,0.28)]">
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 1280px) 40vw, 440px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Tablet & Mobile Interactive Grid */}
      <div className="mt-8 grid gap-5 sm:mt-10 sm:grid-cols-2 lg:hidden">
        {CATEGORY_DETAILS.map((cat, idx) => {
          const gradient = CARD_GRADIENTS[idx % CARD_GRADIENTS.length];
          return (
            <Link
              key={cat.title}
              href={`/services?category=${encodeURIComponent(cat.title)}`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E4E8E0] bg-white p-5 transition-transform duration-300 active:scale-[0.985] sm:p-6"
            >
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] opacity-75"
                style={{
                  backgroundImage: gradient,
                  backgroundSize: "240% 240%",
                  animation: "gradientShift 6s ease-in-out infinite",
                  maskImage:
                    "linear-gradient(to bottom, transparent 0%, black 48%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, transparent 0%, black 48%)",
                }}
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-sm font-semibold italic text-[#5B6049]">
                    0{idx + 1}
                  </span>
                  <span className="group/btn relative inline-flex items-center gap-1.5 overflow-hidden rounded-lg bg-[#1E352D] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                    <span className="absolute -inset-[1px] translate-x-full bg-[#5B6049] transition-transform duration-300 ease-out group-hover:translate-x-0" />
                    <span className="relative z-10">Explore</span>
                    <ArrowRight className="relative z-10 h-3 w-3" />
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#181B19]">
                  {cat.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#646A66]">
                  {cat.subtitle}
                </p>
              </div>
              <div className="relative z-10 mt-5 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted">
                <Image
                  src={cat.image}
                  alt={cat.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
