"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CATEGORY_DETAILS } from "@/data/wedding-data";
import { cn } from "@/lib/utils";

const CARD_GRADIENTS = [
  "linear-gradient(135deg, rgba(245,232,220,0.92) 0%, rgba(226,198,176,0.75) 50%, rgba(212,183,164,0.9) 100%)",
  "linear-gradient(135deg, rgba(232,240,230,0.92) 0%, rgba(206,222,202,0.78) 50%, rgba(190,210,186,0.9) 100%)",
  "linear-gradient(135deg, rgba(246,232,232,0.92) 0%, rgba(232,205,204,0.78) 50%, rgba(218,192,190,0.9) 100%)",
  "linear-gradient(135deg, rgba(244,238,224,0.92) 0%, rgba(226,216,192,0.78) 50%, rgba(214,202,174,0.9) 100%)",
  "linear-gradient(135deg, rgba(245,230,235,0.92) 0%, rgba(228,200,208,0.78) 50%, rgba(215,186,196,0.9) 100%)",
  "linear-gradient(135deg, rgba(242,237,225,0.92) 0%, rgba(223,213,190,0.78) 50%, rgba(210,198,172,0.9) 100%)",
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
                  "pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-[length:200%_200%] transition-opacity duration-700 animate-[gradientShift_8s_ease_infinite]",
                  isExpanded ? "opacity-100" : "opacity-0"
                )}
                style={{
                  backgroundImage: gradient,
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
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1E352D]">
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
