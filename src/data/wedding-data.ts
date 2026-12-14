import { Gem, MapPin, Leaf, Heart, type LucideIcon } from "lucide-react";
import type { WeddingCategory, WeddingService } from "@/types";

export const CATEGORY_DETAILS: {
  title: WeddingCategory;
  subtitle: string;
  image: string;
}[] = [
  {
    title: "Photography & Videography",
    subtitle: "Timeless editorial portraits & cinematic films",
    image: "/images/cat-photography.jpg",
  },
  {
    title: "Wedding Venues",
    subtitle: "Historic estates, sunlit gardens & grand ballrooms",
    image: "/images/cat-venues.jpg",
  },
  {
    title: "Decoration & Florist",
    subtitle: "Bespoke botanical installations & tablescapes",
    image: "/images/cat-decoration.jpg",
  },
  {
    title: "Catering Services",
    subtitle: "Seasonal tasting menus & tiered wedding cakes",
    image: "/images/cat-catering.jpg",
  },
  {
    title: "Makeup & Styling",
    subtitle: "Luminous bridal beauty & morning preparation",
    image: "/images/cat-makeup.jpg",
  },
  {
    title: "Wedding Fashion",
    subtitle: "Couture bridal gowns, veils & bespoke tailoring",
    image: "/images/cat-fashion.jpg",
  },
];

export const HERO_FEATURES: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
}[] = [
  {
    icon: Gem,
    title: "Curated Vendors",
    subtitle: "Vetted Wedding Experts",
  },
  {
    icon: MapPin,
    title: "Beautiful Venues",
    subtitle: "Historic & Scenic Locations",
  },
  {
    icon: Leaf,
    title: "Good Company",
    subtitle: "Family & Friends",
  },
  {
    icon: Heart,
    title: "Brighter Days",
    subtitle: "Planned With Love",
  },
];

export const WHY_CHOOSE_POINTS = [
  {
    title: "Curated Excellence",
    description:
      "Every artisan and venue on WedPlan passes manual curation to uphold refined aesthetic and hospitality standards.",
  },
  {
    title: "Direct Vendor Connection",
    description:
      "Send structured event date requests straight to your chosen creative team without intermediaries or guesswork.",
  },
  {
    title: "Transparent Pricing",
    description:
      "Clear starting rates, comprehensive service galleries, and honest availability before you commit.",
  },
  {
    title: "Dedicated Planning Flow",
    description:
      "Track every booking request from initial inquiry through final confirmation inside one calm workspace.",
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Discover Curated Services",
    description:
      "Explore verified photographers, historic venues, florists, and culinary teams filtered by category, city, and budget.",
  },
  {
    step: "02",
    title: "Submit a Booking Request",
    description:
      "Choose your celebration date, share your venue location and vision, and send a direct inquiry to the vendor.",
  },
  {
    step: "03",
    title: "Confirm & Celebrate",
    description:
      "Track responses in real time from your personal dashboard while vendors confirm availability for your wedding day.",
  },
];

export const SEED_SERVICES: WeddingService[] = [
  {
    _id: "srv-01",
    vendorId: "vnd-01",
    vendorName: "Claire Moreau",
    vendorBusinessName: "Atelier Lumiere Studio",
    vendorPlan: "premium",
    serviceName: "Editorial Film & Digital Wedding Coverage",
    category: "Photography & Videography",
    description:
      "Full-day documentary and editorial portrait photography blending medium-format film with natural digital tones. Includes pre-wedding consultation, two lead photographers, and an heirloom online gallery delivered within four weeks.",
    price: 3800,
    location: "Dhaka",
    images: [
      "/images/cat-photography.jpg",
      "/images/service-couple-2.jpg",
      "/images/service-rings.jpg",
    ],
    status: "approved",
    isActive: true,
    createdAt: "2026-10-10T10:00:00.000Z",
  },
  {
    _id: "srv-02",
    vendorId: "vnd-02",
    vendorName: "Julian Vance",
    vendorBusinessName: "Orangerie & Courtyard Estates",
    vendorPlan: "premium",
    serviceName: "Garden Pavilion & Courtyard Reception Estate",
    category: "Wedding Venues",
    description:
      "An airy botanical courtyard surrounded by manicured boxwood hedges, limestone terraces, and warm bistro lighting for up to 350 guests. Includes bridal suite access, acoustic setup, and dedicated estate coordinator.",
    price: 6500,
    location: "Chattogram",
    images: [
      "/images/cat-venues.jpg",
      "/images/why-choose.jpg",
      "/images/service-ceremony.jpg",
    ],
    status: "approved",
    isActive: true,
    createdAt: "2026-10-12T10:00:00.000Z",
  },
  {
    _id: "srv-03",
    vendorId: "vnd-03",
    vendorName: "Elena Rostova",
    vendorBusinessName: "Maison Botanique",
    vendorPlan: "premium",
    serviceName: "Bespoke Floral Arch & Tablescape Styling",
    category: "Decoration & Florist",
    description:
      "Seasonal garden roses, ranunculus, eucalyptus, and hand-dyed silk ribbons tailored to your ceremony arch, bridal bouquet, and long banquet tablescapes with taper candles.",
    price: 2400,
    location: "Dhaka",
    images: [
      "/images/cat-decoration.jpg",
      "/images/service-bouquet.jpg",
      "/images/why-choose.jpg",
    ],
    status: "approved",
    isActive: true,
    createdAt: "2026-10-15T10:00:00.000Z",
  },
  {
    _id: "srv-04",
    vendorId: "vnd-04",
    vendorName: "Henrik Lindqvist",
    vendorBusinessName: "Saffron & Ivory Culinary",
    vendorPlan: "free",
    serviceName: "Four-Course Plated Banquet & Tiered Cake",
    category: "Catering Services",
    description:
      "Bespoke multi-course reception dining crafted from locally sourced ingredients, paired with an artisanal three-tier buttercream wedding cake accented with fresh blooms and attentive table service.",
    price: 4200,
    location: "Sylhet",
    images: [
      "/images/cat-catering.jpg",
      "/images/service-reception.jpg",
      "/images/service-cake-2.jpg",
    ],
    status: "approved",
    isActive: true,
    createdAt: "2026-10-18T10:00:00.000Z",
  },
  {
    _id: "srv-05",
    vendorId: "vnd-05",
    vendorName: "Nadia Karim",
    vendorBusinessName: "Velvet Veil Artistry",
    vendorPlan: "free",
    serviceName: "Luminous Bridal Makeup & Hair Atelier",
    category: "Makeup & Styling",
    description:
      "Skin-first bridal makeup and timeless sculptural updo styling designed to stay radiant from morning vows through late-evening reception. Includes full trial session and touch-up kit.",
    price: 850,
    location: "Dhaka",
    images: [
      "/images/cat-makeup.jpg",
      "/images/service-fashion-2.jpg",
      "/images/service-couple-2.jpg",
    ],
    status: "approved",
    isActive: true,
    createdAt: "2026-10-20T10:00:00.000Z",
  },
  {
    _id: "srv-06",
    vendorId: "vnd-06",
    vendorName: "Aurelia Couture",
    vendorBusinessName: "Atelier Aurelia Bridal",
    vendorPlan: "premium",
    serviceName: "Custom Lace Bridal Gown & Veil Fitting",
    category: "Wedding Fashion",
    description:
      "Hand-embroidered silk organza and French lace bridal gowns tailored across three private fittings, paired with cathedral-length tulle veils and coordinated groom suiting.",
    price: 2900,
    location: "Rajshahi",
    images: [
      "/images/cat-fashion.jpg",
      "/images/service-fashion-2.jpg",
      "/images/service-bouquet.jpg",
    ],
    status: "approved",
    isActive: true,
    createdAt: "2026-10-22T10:00:00.000Z",
  },
  {
    _id: "srv-07",
    vendorId: "vnd-01",
    vendorName: "Claire Moreau",
    vendorBusinessName: "Atelier Lumiere Studio",
    vendorPlan: "premium",
    serviceName: "Sunset Engagement & Intimate Elopement Session",
    category: "Photography & Videography",
    description:
      "Two-hour golden hour portrait storytelling in historic gardens or coastal overlooks, delivering 120 hand-graded editorial photographs and an announcement print folio.",
    price: 1200,
    location: "Cox's Bazar",
    images: [
      "/images/service-evening.jpg",
      "/images/service-rings.jpg",
      "/images/cat-photography.jpg",
    ],
    status: "approved",
    isActive: true,
    createdAt: "2026-10-25T10:00:00.000Z",
  },
  {
    _id: "srv-08",
    vendorId: "vnd-02",
    vendorName: "Julian Vance",
    vendorBusinessName: "Orangerie & Courtyard Estates",
    vendorPlan: "premium",
    serviceName: "Candlelit Glasshouse Ceremony & Dinner",
    category: "Wedding Venues",
    description:
      "Intimate glass conservatory venue accommodating up to 140 guests with hanging floral chandeliers, private terrace cocktails, and curated sound acoustics.",
    price: 5100,
    location: "Sylhet",
    images: [
      "/images/why-choose.jpg",
      "/images/cat-venues.jpg",
      "/images/service-ceremony.jpg",
    ],
    status: "approved",
    isActive: true,
    createdAt: "2026-10-28T10:00:00.000Z",
  },
];
