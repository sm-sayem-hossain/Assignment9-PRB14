# WedPlan: Wedding Planning Platform (Client)

WedPlan is a wedding planning platform where couples discover curated wedding services and submit booking inquiries, vendors showcase their portfolios and upgrade via Stripe Checkout, and administrators moderate listings, members, and platform transactions.

## Important Features

* **Public Service Discovery**: Explore featured wedding offerings, search by keyword, filter by category or city, and sort services by price in ascending or descending order.
* **Authentication and Role Protection**: Powered by Better Auth with email credentials, Google OAuth, and server verified JWT tokens across dedicated Customer, Vendor, and Admin workspaces.
* **Booking Inquiry Workflow**: Authenticated customers can request event dates on approved services, track status updates, and cancel pending requests.
* **Vendor Studio Management**: Vendors publish services with multi image ImgBB uploads, manage service availability, respond to booking requests, and upgrade from the Free plan (up to 3 active services) to Premium via Stripe Checkout.
* **Admin Moderation**: Administrators manage registered users (search, filter, block, and unblock), approve or reject pending services, and inspect verified Stripe transaction records.

## Technology Stack

* **Framework**: Next.js 16 (App Router, TypeScript)
* **Styling and UI**: Tailwind CSS v4, ShadCN UI, Framer Motion, Lucide Icons, Sonner
* **Authentication**: Better Auth
* **Media Hosting**: ImgBB API
* **Payments**: Stripe Checkout (Test Mode)

## Installation Instructions

1. Clone the client repository:
   ```bash
   git clone https://github.com/sm-sayem-hossain/Assignment9-PRB14.git
   cd Assignment9-PRB14
   ```

2. Install project dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root using `.env.example` as a template:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5001
   NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
   ```

## How to Run Locally

1. Ensure the backend server is running on port 5001 (or your configured API port).
2. Start the Next.js development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Live Website and Repositories

* **Live Website**: [https://assignment9-prb14.vercel.app](https://assignment9-prb14.vercel.app)
* **Client Repository**: [https://github.com/sm-sayem-hossain/Assignment9-PRB14](https://github.com/sm-sayem-hossain/Assignment9-PRB14)
* **Server Repository**: [https://github.com/sm-sayem-hossain/Assignment9-PRB14-server](https://github.com/sm-sayem-hossain/Assignment9-PRB14-server)
