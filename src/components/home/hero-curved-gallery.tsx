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
        const cardWidth =
          containerWidth < 640 ? 136 : containerWidth < 1024 ? 170 : 196;
        const stride = cardWidth * 1.02;
        const totalWidth = stride * GALLERY_ITEMS.length;

        if (!pausedRef.current) {
          offset = (offset + dt * 42) % totalWidth;
        }

        const halfWidth = containerWidth / 2;

        GALLERY_ITEMS.forEach((_, idx) => {
          const el = cardRefs.current[idx];
          if (!el) return;

          // Wrap position seamlessly around [-totalWidth/2, totalWidth/2]
          let rawX = idx * stride - offset;
          while (rawX < -totalWidth / 2) rawX += totalWidth;
          while (rawX > totalWidth / 2) rawX -= totalWidth;

          // Normalized progress (-1 to +1 at viewport edges)
          const norm = rawX / Math.max(halfWidth, 1);
          const absNorm = Math.min(Math.abs(norm), 1.45);

          // Nonlinear X mapping so tightly packed small center cards & large outer cards almost touch
          const curvedNorm =
            Math.sign(norm) *
            (Math.pow(absNorm, 1.38) * 0.78 + absNorm * 0.24);
          const visualX = curvedNorm * halfWidth;

          // Huge size difference: ~0.52 in center -> ~1.38 at outer edges
          const scale = 0.52 + Math.pow(absNorm, 1.45) * 0.84;
          const rotateY = -norm * 28;
          const translateZ = Math.pow(absNorm, 1.4) * 110 - 60;
          const zIndex = Math.round(absNorm * 40);

          // Smooth side motion blur on outer edge cards
          const edgeBlur =
            absNorm > 0.72 ? Math.min((absNorm - 0.72) * 7.5, 4.5) : 0;
          const opacity =
            absNorm > 1.25 ? Math.max(0, 1 - (absNorm - 1.25) * 5) : 1;

          el.style.width = `${cardWidth}px`;
          el.style.transform = `translate3d(${visualX - cardWidth / 2}px, -50%, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
          el.style.filter =
            edgeBlur > 0.1 ? `blur(${edgeBlur.toFixed(1)}px)` : "none";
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
      className="relative mx-auto h-[290px] w-full overflow-hidden sm:h-[360px] lg:h-[410px]"
      style={{
        perspective: "1100px",
        perspectiveOrigin: "50% 50%",
        maskImage:
          "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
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
