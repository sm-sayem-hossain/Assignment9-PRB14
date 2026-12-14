"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

interface GalleryItem {
  src: string;
  alt: string;
  category: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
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
];

export function HeroCurvedGallery() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pausedRef = useRef(false);

  useEffect(() => {
    let rafId = 0;
    let offset = 0;
    let lastTime = performance.now();

    const updateTransforms = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const container = containerRef.current;
      if (container) {
        const containerWidth = container.clientWidth;
        const cardWidth = containerWidth < 640 ? 150 : containerWidth < 1024 ? 185 : 215;
        const gap = containerWidth < 640 ? 14 : 20;
        const stride = cardWidth + gap;
        const totalWidth = stride * GALLERY_ITEMS.length;

        if (!pausedRef.current) {
          offset = (offset + dt * 36) % totalWidth;
        }

        const halfWidth = containerWidth / 2;

        GALLERY_ITEMS.forEach((_, idx) => {
          const el = cardRefs.current[idx];
          if (!el) return;

          // Wrap position seamlessly around [-totalWidth/2, totalWidth/2]
          let rawX = idx * stride - offset;
          while (rawX < -totalWidth / 2) rawX += totalWidth;
          while (rawX > totalWidth / 2) rawX -= totalWidth;

          // Normalized distance from center (-1 to +1 at viewport edges)
          const norm = rawX / Math.max(halfWidth, 1);
          const absNorm = Math.min(Math.abs(norm), 1.35);

          // Concave arc: smaller in center, larger & curved inward at edges
          const scale = 0.72 + Math.pow(absNorm, 1.45) * 0.44;
          const rotateY = -norm * 26;
          const translateZ = Math.pow(absNorm, 1.4) * 90 - 40;
          const zIndex = Math.round(absNorm * 30);
          const opacity = absNorm > 1.28 ? Math.max(0, 1 - (absNorm - 1.28) * 6) : 1;

          el.style.width = `${cardWidth}px`;
          el.style.transform = `translate3d(${rawX - cardWidth / 2}px, -50%, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
          el.style.zIndex = String(zIndex);
          el.style.opacity = String(opacity);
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
      className="relative mx-auto h-[250px] w-full overflow-hidden sm:h-[310px] lg:h-[350px]"
      style={{
        perspective: "1100px",
        perspectiveOrigin: "50% 50%",
      }}
    >
      <div className="relative h-full w-full" style={{ transformStyle: "preserve-3d" }}>
        {GALLERY_ITEMS.map((item, idx) => (
          <Link
            key={item.src}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            href={`/services?category=${encodeURIComponent(item.category)}`}
            aria-label={item.alt}
            className="group absolute left-1/2 top-1/2 aspect-[3/4] overflow-hidden rounded-2xl bg-muted shadow-[0_20px_45px_-20px_rgba(24,27,25,0.35)] will-change-transform"
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              priority={idx < 5}
              sizes="240px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>
        ))}
      </div>
    </div>
  );
}
