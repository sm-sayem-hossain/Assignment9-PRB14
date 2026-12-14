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
  {
    src: "/images/service-rings.jpg",
    alt: "Wedding rings detail",
    category: "Photography & Videography",
  },
  {
    src: "/images/service-evening.jpg",
    alt: "Evening celebration lighting",
    category: "Wedding Venues",
  },
  {
    src: "/images/cat-photography.jpg",
    alt: "Timeless wedding photography",
    category: "Photography & Videography",
  },
  {
    src: "/images/service-fashion-2.jpg",
    alt: "Bridal gown & tailoring",
    category: "Wedding Fashion",
  },
  {
    src: "/images/hero-wedding.jpg",
    alt: "Garden ceremony vows",
    category: "Wedding Venues",
  },
  {
    src: "/images/cat-decoration.jpg",
    alt: "Floral stage centerpiece",
    category: "Decoration & Florist",
  },
  {
    src: "/images/service-bouquet.jpg",
    alt: "Handcrafted wedding bouquet",
    category: "Decoration & Florist",
  },
  {
    src: "/images/cat-venues.jpg",
    alt: "Courtyard wedding dining",
    category: "Wedding Venues",
  },
];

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
        const w = container.clientWidth;
        const isMobile = w < 640;
        const isTablet = w >= 640 && w < 1024;

        // Slimmer width + taller vertical aspect for dramatic vertical side cards
        const radius = isMobile ? 420 : isTablet ? 580 : 760;
        const camZ = isMobile ? 95 : isTablet ? 155 : 220;
        const cardWidth = isMobile ? 76 : isTablet ? 96 : 112;
        const gapAngleDeg = isMobile ? 1.2 : 1.1;
        const cardArcDeg = ((cardWidth / radius) * 180) / Math.PI;
        const stepDeg = cardArcDeg + gapAngleDeg;

        if (!pausedRef.current) {
          scrollIndex = (scrollIndex + dt * 0.45) % total;
        }

        const halfSpan = total / 2;

        BASE_ITEMS.forEach((_, idx) => {
          const el = cardRefs.current[idx];
          if (!el) return;

          // Shortest wrapped index distance from current scrollIndex
          let rel = idx - scrollIndex;
          while (rel < -halfSpan) rel += total;
          while (rel >= halfSpan) rel -= total;

          // Positive theta rotates the -Z wall card toward the left in CSS 3D
          const theta = -rel * stepDeg;
          const absTheta = Math.abs(theta);

          // Reduce vertical height in the center while keeping width the same
          const edgeRatio = Math.min(absTheta / 75, 1);
          const heightFactor = 0.54 + Math.pow(edgeRatio, 1.45) * 0.5;
          const cardHeight = Math.round(cardWidth * 2.1 * heightFactor);

          // Hide cards wrapping around the back edge (> 86deg)
          const visible = absTheta < 86;
          const opacity =
            absTheta > 79 ? Math.max(0, 1 - (absTheta - 79) / 7) : 1;

          el.style.width = `${cardWidth}px`;
          el.style.height = `${cardHeight}px`;
          el.style.transform = `translate3d(-50%, -50%, ${camZ}px) rotateY(${theta}deg) translateZ(${-radius}px)`;
          el.style.opacity = visible ? String(opacity) : "0";
          el.style.pointerEvents = visible ? "auto" : "none";
          el.style.zIndex = String(Math.round(absTheta * 10));
        });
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
      className="relative mx-auto h-[300px] w-full overflow-hidden sm:h-[380px] lg:h-[460px]"
      style={{
        perspective: "320px",
        perspectiveOrigin: "50% 50%",
      }}
    >
      <div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
      >
        {BASE_ITEMS.map((item, idx) => (
          <Link
            key={`${item.src}-${idx}`}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            href={`/services?category=${encodeURIComponent(item.category)}`}
            aria-label={item.alt}
            className="group absolute left-1/2 top-1/2 overflow-hidden rounded-none bg-muted will-change-transform"
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              priority={idx < 8}
              sizes="240px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
