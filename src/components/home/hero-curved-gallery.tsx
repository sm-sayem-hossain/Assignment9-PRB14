"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

interface GalleryItem {
  src: string;
  alt: string;
  category: string;
}

const BASE_ITEMS: GalleryItem[] = [
  {
    src: "/images/hero-wedding.jpg",
    alt: "Sunlit garden wedding ceremony",
    category: "Wedding Venues",
  },
  {
    src: "/images/cat-decoration.jpg",
    alt: "Botanical floral reception arch",
    category: "Decoration & Florist",
  },
  {
    src: "/images/service-couple-2.jpg",
    alt: "Editorial couple portrait",
    category: "Photography & Videography",
  },
  {
    src: "/images/cat-venues.jpg",
    alt: "Outdoor courtyard reception dining",
    category: "Wedding Venues",
  },
  {
    src: "/images/service-bouquet.jpg",
    alt: "Artisan bridal floral bouquet",
    category: "Decoration & Florist",
  },
  {
    src: "/images/cat-catering.jpg",
    alt: "Tiered wedding cake & catering",
    category: "Catering Services",
  },
  {
    src: "/images/cat-makeup.jpg",
    alt: "Bridal makeup & styling",
    category: "Makeup & Styling",
  },
  {
    src: "/images/service-ceremony.jpg",
    alt: "Intimate ceremony floral aisle",
    category: "Decoration & Florist",
  },
  {
    src: "/images/cat-fashion.jpg",
    alt: "Bespoke bridal & groom attire",
    category: "Wedding Fashion",
  },
  {
    src: "/images/why-choose.jpg",
    alt: "Candlelit wedding reception",
    category: "Wedding Venues",
  },
  {
    src: "/images/service-reception.jpg",
    alt: "Evening wedding reception table",
    category: "Wedding Venues",
  },
  {
    src: "/images/service-cake-2.jpg",
    alt: "Floral tiered wedding cake",
    category: "Catering Services",
  },
];

function getCardMetrics(x: number, halfWidth: number, baseWidth: number) {
  const norm = x / Math.max(halfWidth, 1);
  const absNorm = Math.min(Math.abs(norm), 1.45);
  const scale = 0.5 + Math.pow(absNorm, 1.45) * 0.9;
  const rotateYDeg = -norm * 26;
  const projectedWidth =
    baseWidth * scale * Math.max(Math.cos((rotateYDeg * Math.PI) / 180), 0.55);
  return { norm, absNorm, scale, rotateYDeg, projectedWidth };
}

export function HeroCurvedGallery() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pausedRef = useRef(false);

  useEffect(() => {
    let rafId = 0;
    let scrollIndex = 0;
    let lastTime = performance.now();
    const total = BASE_ITEMS.length;

    const updateTransforms = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const container = containerRef.current;
      if (container) {
        const containerWidth = container.clientWidth;
        const halfWidth = containerWidth / 2;
        const baseWidth =
          containerWidth < 640 ? 132 : containerWidth < 1024 ? 168 : 196;
        const gap = containerWidth < 640 ? 8 : 12;

        if (!pausedRef.current) {
          scrollIndex = (scrollIndex + dt * 0.42) % total;
        }

        const baseIdx = Math.floor(scrollIndex);
        const frac = scrollIndex - baseIdx;

        // Place center-most slot first, then step left & right with equal visual gap
        const slotCount = total;
        const halfSlots = Math.floor(slotCount / 2);
        const positions = new Array<number>(slotCount).fill(0);

        // Center slot (offset 0) shifts smoothly left by frac * (centerWidth + gap)
        const centerMetrics = getCardMetrics(0, halfWidth, baseWidth);
        const centerStep = centerMetrics.projectedWidth + gap;
        const centerRel = 0;
        const centerX = -frac * centerStep;
        positions[halfSlots] = centerX;

        // Walk right from center
        let prevX = centerX;
        let prevW = getCardMetrics(prevX, halfWidth, baseWidth).projectedWidth;
        for (let step = 1; step <= halfSlots - 1; step++) {
          const slot = halfSlots + step;
          // Two-pass estimate for exact edge-to-edge gap
          const roughX = prevX + prevW + gap;
          const nextW = getCardMetrics(roughX, halfWidth, baseWidth).projectedWidth;
          const exactX = prevX + prevW / 2 + gap + nextW / 2;
          positions[slot] = exactX;
          prevX = exactX;
          prevW = getCardMetrics(exactX, halfWidth, baseWidth).projectedWidth;
        }

        // Walk left from center
        prevX = centerX;
        prevW = getCardMetrics(prevX, halfWidth, baseWidth).projectedWidth;
        for (let step = 1; step <= halfSlots; step++) {
          const slot = halfSlots - step;
          const roughX = prevX - prevW - gap;
          const nextW = getCardMetrics(roughX, halfWidth, baseWidth).projectedWidth;
          const exactX = prevX - prevW / 2 - gap - nextW / 2;
          positions[slot] = exactX;
          prevX = exactX;
          prevW = getCardMetrics(exactX, halfWidth, baseWidth).projectedWidth;
        }

        // Apply transforms to the mapped DOM card for each item
        for (let slot = 0; slot < slotCount; slot++) {
          const relSlot = slot - halfSlots + centerRel;
          const itemIdx = (((baseIdx + relSlot) % total) + total) % total;
          const el = cardRefs.current[itemIdx];
          if (!el) continue;

          const x = positions[slot];
          const { absNorm, scale, rotateYDeg } = getCardMetrics(
            x,
            halfWidth,
            baseWidth
          );
          const translateZ = Math.pow(absNorm, 1.4) * 110 - 60;
          const zIndex = Math.round(absNorm * 40);
          const edgeBlur =
            absNorm > 0.72 ? Math.min((absNorm - 0.72) * 7.5, 4.5) : 0;
          const opacity =
            absNorm > 1.28 ? Math.max(0, 1 - (absNorm - 1.28) * 5) : 1;

          el.style.width = `${baseWidth}px`;
          el.style.transform = `translate3d(${x - baseWidth / 2}px, -50%, ${translateZ}px) rotateY(${rotateYDeg}deg) scale(${scale})`;
          el.style.filter =
            edgeBlur > 0.1 ? `blur(${edgeBlur.toFixed(1)}px)` : "none";
          el.style.zIndex = String(zIndex);
          el.style.opacity = String(opacity);
        }
      }

      rafId = requestAnimationFrame(updateTransforms);
    };

    rafId = requestAnimationFrame(updateTransforms);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      className="relative mx-auto h-[290px] w-full overflow-hidden sm:h-[360px] lg:h-[410px]"
      style={{
        perspective: "1100px",
        perspectiveOrigin: "50% 50%",
        maskImage:
          "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
      }}
    >
      <div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
      >
        {BASE_ITEMS.map((item, idx) => (
          <Link
            key={item.src}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            href={`/services?category=${encodeURIComponent(item.category)}`}
            aria-label={item.alt}
            className="group absolute left-1/2 top-1/2 aspect-[3/4] overflow-hidden rounded-none bg-muted shadow-[0_20px_45px_-20px_rgba(24,27,25,0.35)] will-change-transform"
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              priority={idx < 6}
              sizes="240px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
