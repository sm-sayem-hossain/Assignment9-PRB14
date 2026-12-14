# WedPlan — Wedding Planning Platform (Client)

WedPlan is a role-based wedding planning platform where couples discover curated wedding services and submit booking inquiries, vendors showcase their portfolios and upgrade via Stripe Checkout, and administrators moderate listings, members, and platform transactions.

## Key Features

- **Public Discovery & Editorial Browsing**: Explore featured wedding offerings, filter by category or city, search by keyword, and sort by price (ascending & descending).
- **Authentication & Role Protection**: Powered by Better Auth (credentials + Google OAuth) with server-verified JWT tokens and dedicated workspaces for Customers, Vendors, and Admins.
- **Booking Inquiry Workflow**: Authenticated customers can request event dates on approved services, track status updates, and cancel pending requests.
- **Vendor Studio Management**: Vendors publish services with multi-image ImgBB uploads, manage service availability, respond to booking requests, and upgrade from Free (up to 3 active services) to Premium via Stripe Checkout.
- **Admin Moderation**: Manage registered users (search, filter, block/unblock), approve or reject pending services, and inspect verified Stripe transaction records.

## Technology Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling & UI**: Tailwind CSS v4, ShadCN UI, Framer Motion, Lucide Icons, Sonner
- **Authentication**: Better Auth (`better-auth/react`)
- **Media Hosting**: ImgBB API
- **Payments**: Stripe Checkout (Test Mode)

## Installation & Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/sm-sayem-hossain/Assignment9-PRB14.git
   cd Assignment9-PRB14
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables by creating `.env.local` from `.env.example`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Links

- **Client Repository**: [Assignment9-PRB14](https://github.com/sm-sayem-hossain/Assignment9-PRB14)
- **Server Repository**: [Assignment9-PRB14-server](https://github.com/sm-sayem-hossain/Assignment9-PRB14-server)
- **Live Website**: [https://assignment9-prb14.vercel.app](https://assignment9-prb14.vercel.app)
