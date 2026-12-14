export type UserRole = "customer" | "vendor" | "admin";

export type SubscriptionPlan = "free" | "premium";

export type ServiceStatus = "pending" | "approved" | "rejected";

export type BookingStatus = "Pending" | "Accepted" | "Rejected" | "Cancelled";

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  isBlocked: boolean;
  businessName?: string;
  phone?: string;
  location?: string;
  bio?: string;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt?: string | null;
  createdAt?: string;
}

export interface VendorSummary {
  _id: string;
  name: string;
  businessName?: string;
  email?: string;
  image?: string;
  subscriptionPlan?: SubscriptionPlan;
}

export interface WeddingService {
  _id: string;
  vendorId: string | VendorSummary;
  vendorName?: string;
  vendorBusinessName?: string;
  vendorPlan?: SubscriptionPlan;
  vendorImage?: string;
  serviceName: string;
  category: WeddingCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ServiceStatus;
  isActive: boolean;
  createdAt: string;
}

export interface BookingRequest {
  _id: string;
  serviceId: string | WeddingService;
  vendorId: string | VendorSummary;
  customerId: string | UserProfile;
  serviceName?: string;
  serviceImage?: string;
  serviceCategory?: WeddingCategory;
  servicePrice?: number;
  vendorName?: string;
  vendorBusinessName?: string;
  customerName?: string;
  customerEmail?: string;
  customerImage?: string;
  eventDate: string;
  eventLocation: string;
  message: string;
  status: BookingStatus;
  createdAt: string;
}

export interface PlatformTransaction {
  _id: string;
  vendorId: string | VendorSummary;
  vendorName?: string;
  vendorEmail?: string;
  plan: SubscriptionPlan;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string;
  status: "paid" | "pending" | "failed" | "expired";
  createdAt: string;
}

export type WeddingCategory =
  | "Photography & Videography"
  | "Wedding Venues"
  | "Decoration & Florist"
  | "Catering Services"
  | "Makeup & Styling"
  | "Wedding Fashion";

export const WEDDING_CATEGORIES: WeddingCategory[] = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
];
