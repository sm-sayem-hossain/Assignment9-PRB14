<div align="center">
  <h1>WedPlan</h1>
  <p><strong>Wedding Planning Platform</strong></p>
  <p>
    <a href="https://assignment9-prb14.vercel.app"><strong>Visit Live Website</strong></a>
    &nbsp;&middot;&nbsp;
    <a href="https://assignment9-prb14-server.vercel.app"><strong>API Server</strong></a>
  </p>
</div>

---

## Overview

WedPlan is a full stack wedding marketplace and planning platform crafted to connect couples with vetted wedding photographers, venues, decorators, caterers, makeup artists, and bridal fashion studios. Instead of scattered spreadsheets and unverified listings, couples can explore curated offerings, compare transparent package pricing, and manage booking requests inside one calm editorial workspace.

---

## Core Capabilities

### Couples and Guests
* Browse approved wedding services with live search, category filtering, location filtering, and price sorting.
* Inspect multi image service galleries, full package descriptions, and vendor details on dedicated service pages.
* Submit event date booking requests with guest counts and custom celebration notes.
* Track request statuses across pending, accepted, declined, and cancelled states from a personal booking workspace.
* Subscribe to seasonal wedding notes directly from the platform footer.

### Wedding Vendors
* Publish new wedding services with multi photo uploads hosted via ImgBB.
* Edit, pause, or remove published offerings at any time from the vendor inventory manager.
* Review incoming couple inquiries and accept or decline bookings with one click.
* Upgrade studio visibility through recurring Stripe Checkout subscription plans with automated webhook synchronization.

### Platform Administrators
* Monitor live platform metrics including registered users, active vendors, published services, pending approvals, and subscription revenue.
* Moderate vendor service submissions by approving or rejecting listings before they appear publicly.
* Manage user accounts, role assignments, and account access controls.
* Audit Stripe subscription transactions and review newsletter subscribers from dedicated admin views.

---

## Design and Interactive Craft

WedPlan moves away from generic dashboard templates in favor of a bespoke editorial aesthetic built on a calm botanical palette (`#F5F6F3`, `#ECEFE9`, `#1E352D`, and `#5B6049`):

* **3D Curved Hero Gallery**: A continuous concave cylindrical perspective ribbon showcasing curated wedding photography above the fold.
* **Morphing Category Showcase**: Smoothly expanding horizontal category cards with shifting ambient gradients on desktop and tactile interactive cards on mobile.
* **Borderless Service Cards**: Clean magazine style service cards pairing crisp photography with uncluttered typography and right to left color wipe buttons.
* **Sticky Layered Dome Showcase**: An interactive 3D spherical photo dome paired with a sticky curtain scroll transition into the planning journey section.
* **Responsive Across Devices**: Tailored spacing, touch friendly navigation drawers, and adaptive 3D geometry across mobile, tablet, and desktop screens.

---

## Technology Stack

* **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, GSAP, Lucide Icons, Sonner
* **Backend**: Express.js, TypeScript, MongoDB
* **Authentication**: Better Auth with Email/Password and Google OAuth
* **Payments**: Stripe Checkout and Webhooks
* **Media Hosting**: ImgBB Image Upload API
* **Deployment**: Vercel

---

## Platform Architecture

* **Live Web Application**: https://assignment9-prb14.vercel.app
* **Backend API**: https://assignment9-prb14-server.vercel.app
* **Role Based Access**: Dedicated workspaces for `customer`, `vendor`, and `admin` accounts with protected routes and read only profile views until editing is explicitly enabled.
