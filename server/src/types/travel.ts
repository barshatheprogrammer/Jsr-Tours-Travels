import type { BookingStatus } from "../lib/business-config";

export type LanguageCode = "en" | "bn" | "hi";

export interface Destination {
  id: string;
  slug: string;
  name: string;
  region: string;
  country: string;
  shortDescription: string;
  fullDescription: string;
  heroImage: string;
  categories: string[];
  popularAttractions: string[];
  bestTimeToVisit: string;
  recommendedDuration: string;
  weatherQuery: string;
  latitude: number;
  longitude: number;
  packingTips: string[];
  seasonalAdvice: string;
  isPublished: boolean;
  displayOrder: number;
}

export interface PackageItineraryDay {
  dayNumber: number;
  title: string;
  description: string;
  highlights: string[];
  meals?: string;
  overnightStay?: string;
}

export interface PackageFAQ {
  question: string;
  answer: string;
}

export interface TourPackage {
  id: string;
  slug: string;
  title: string;
  destinationSlug: string;
  destinationLocation: string;
  durationNights: number;
  durationDays: number;
  durationLabel: string;
  shortSummary: string;
  overview: string;
  heroImage: string;
  galleryImages: string[];
  categories: string[];
  isInternational: boolean;
  isFeatured: boolean;
  isSuggestedTemplate: boolean;
  keyAttractions: string[];
  hotelCategory: string;
  transportationDetails: string;
  mealPlan: string;
  sightseeingInfo: string;
  inclusions: string[];
  exclusions: string[];
  optionalActivities: string[];
  bestTimeToVisit: string;
  distanceFromPanagarh: string;
  pickupDropInfo: string;
  travelGuidelines: string[];
  cancellationPolicy: string;
  startingPriceInr: number | null;
  priceDisplayNote: string;
  itinerary: PackageItineraryDay[];
  faqs: PackageFAQ[];
  isPublished: boolean;
}

export interface VehicleCategory {
  id: string;
  slug: string;
  category: string;
  name: string;
  imageUrl: string;
  seatingCapacity: string;
  luggageCapacity: string;
  acAvailable: boolean;
  rentalOptions: string[];
  features: string[];
  availabilityNote: string;
  isPublished: boolean;
}

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  mobile: string;
  email?: string;
  destination: string;
  travelDate?: string;
  travellersCount: number;
  budgetRange?: string;
  tripType?: string;
  source:
    | "quick_form"
    | "contact_form"
    | "car_rental"
    | "trip_planner"
    | "destination_page"
    | "services_page"
    | "offers_page";
  message?: string;
  consentGiven: boolean;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingRecord {
  id: string;
  referenceCode: string;
  packageId?: string;
  packageTitle?: string;
  destination: string;
  travelDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  fullName: string;
  mobile: string;
  email: string;
  pickupLocation?: string;
  specialRequirements?: string;
  couponCode?: string;
  estimatedAmountInr: number | null;
  discountAmountInr: number;
  bookingStage: "enquiry" | "provisional_reservation" | "confirmed_booking";
  status: BookingStatus;
  termsAccepted: boolean;
  communicationConsent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CouponRecord {
  id: string;
  code: string;
  title: string;
  category: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minBookingAmountInr: number;
  maxDiscountInr: number | null;
  eligiblePackageSlugs: string[];
  validFrom: string;
  validUntil: string;
  usageLimit: number | null;
  timesUsed: number;
  isActive: boolean;
}

export interface ReviewRecord {
  id: string;
  customerName: string;
  customerPhotoUrl?: string;
  rating: number;
  destination: string;
  reviewText: string;
  travelDate?: string;
  isVerified: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface CallbackRequestRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  preferredTime: string;
  enquiryCategory: string;
  message?: string;
  status: "pending" | "scheduled" | "completed" | "cancelled";
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  marketingConsent: boolean;
  isSubscribed: boolean;
  unsubscribeToken: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  readTimeMinutes: number;
  tags: string[];
  isPublished: boolean;
  publishedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  location: string;
  caption: string;
  isAuthorised: boolean;
  isPublished: boolean;
}

export interface PaymentRecord {
  id: string;
  bookingReference: string;
  gateway: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  amountInr: number;
  paymentType: "advance" | "full";
  paymentMethod?: string;
  status: "created" | "authorized" | "captured" | "failed" | "refunded";
  receiptNumber: string;
  refundStatus?: string;
  createdAt: string;
}

export interface NotificationLog {
  id: string;
  referenceCode: string;
  channel: "email" | "sms" | "whatsapp_business" | "dashboard";
  recipient: string;
  subject: string;
  status: "queued" | "sent" | "failed" | "unconfigured";
  detail: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  createdAt: string;
}

export interface ChatbotKBEntry {
  id: string;
  topic: string;
  keywords: string[];
  answer: string;
  isActive: boolean;
}

export interface CustomerUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: "super_admin" | "manager" | "editor" | "support";
  passwordHash: string;
  isActive: boolean;
  lastLoginAt?: string;
}

export interface WebsiteSettings {
  heroHeading: string;
  heroSubheading: string;
  heroDescription: string;
  businessHours: string;
  emergencyHelpline: string;
  announcementBanner: string;
  seoSiteTitle: string;
  seoMetaDescription: string;
  googleAnalyticsEnabled: boolean;
  onlinePaymentsEnabled: boolean;
  customTranslations: Partial<Record<LanguageCode, Record<string, string>>>;
}
