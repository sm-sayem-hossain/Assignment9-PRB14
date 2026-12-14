import Link from "next/link";
import { Mail, MapPin, Phone, Instagram, Facebook, Globe } from "lucide-react";
import { WEDDING_CATEGORIES } from "@/types";

export function Footer() {
  return (
    <footer className="mt-auto bg-plum text-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Short Description */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-baseline gap-1 font-serif text-3xl tracking-tight text-white"
            >
              <span>Wed</span>
              <span className="italic font-normal text-[#E0A79A]">Plan</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#E7DCE0]">
              Curating unforgettable weddings by connecting couples with
              distinguished venues, photographers, florists, and culinary
              artisans.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan on Instagram"
                className="text-[#E7DCE0] transition-colors hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan on Facebook"
                className="text-[#E7DCE0] transition-colors hover:text-white"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://wedplan.example.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan Website"
                className="text-[#E7DCE0] transition-colors hover:text-white"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E0A79A]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E7DCE0]">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="transition-colors hover:text-white"
                >
                  Browse Services
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-in"
                  className="transition-colors hover:text-white"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-up"
                  className="transition-colors hover:text-white"
                >
                  Become a Member
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Categories */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E0A79A]">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E7DCE0]">
              {WEDDING_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/services?category=${encodeURIComponent(category)}`}
                    className="transition-colors hover:text-white"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E0A79A]">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#E7DCE0]">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#E0A79A]" />
                <span>+880 1711-004820</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#E0A79A]" />
                <span>concierge@wedplan.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E0A79A]" />
                <span>House 24, Road 11, Banani, Dhaka 1213</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 pt-6 text-xs text-[#CBBBC0] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} WedPlan. All rights reserved.</p>
          <p>Crafted for serene, memorable wedding planning.</p>
        </div>
      </div>
    </footer>
  );
}
