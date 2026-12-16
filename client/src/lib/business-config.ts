export const BUSINESS_INFO = {
  brandName: "JSR Tours and Travels",
  shortName: "JSR",
  tagline: "Your Journey, Our Responsibility.",
  domain: process.env.NEXT_PUBLIC_SITE_URL || "https://jsr-tours-travels-k621.vercel.app",
  phoneDisplay: "+91 7679829350",
  phoneHref: "tel:+917679829350",
  whatsappNumber: "917679829350",
  whatsappUrl: "https://wa.me/917679829350",
  email: "jsrbrother4@gmail.com",
  emailHref: "mailto:jsrbrother4@gmail.com",
  address: "Panagarh, Darjeeling More, Paschim Bardhaman – 713148, West Bengal, India",
  locality: "Panagarh, Darjeeling More",
  district: "Paschim Bardhaman",
  postalCode: "713148",
  state: "West Bengal",
  country: "India",
  currency: "INR",
  currencySymbol: "₹",
  timeZone: "Asia/Kolkata",
  googleMapsSearchUrl:
    "https://www.google.com/maps/search/?api=1&query=Panagarh%2C+Darjeeling+More%2C+Paschim+Bardhaman+713148",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=Panagarh%2C%20Darjeeling%20More%2C%20Paschim%20Bardhaman%20713148&t=&z=14&ie=UTF8&iwloc=&output=embed",
  businessHoursNote: "Enquiry & WhatsApp Assistance: Confirm exact office timings directly with JSR Tours and Travels.",
  emergencyNote:
    "For active travellers needing assistance, call +91 7679829350 (general support line while a dedicated emergency helpline is being configured).",
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const BOOKING_STATUSES = [
  "New Enquiry",
  "Contacted",
  "Quotation Sent",
  "Awaiting Confirmation",
  "Payment Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const DESTINATION_CATEGORIES = [
  "Mountains",
  "Beaches",
  "Adventure",
  "Pilgrimage",
  "Honeymoon",
  "Family Holidays",
  "International Travel",
] as const;

export const PACKAGE_CATEGORIES = [
  "Family Tours",
  "Honeymoon Tours",
  "Adventure Tours",
  "Group Tours",
  "Weekend Getaways",
  "Religious Tours",
  "Domestic Tours",
  "International Tours",
] as const;

export const SUPPORTED_CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "AED", symbol: "AED", name: "UAE Dirham" },
  { code: "THB", symbol: "฿", name: "Thai Baht" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "BTN", symbol: "Nu.", name: "Bhutanese Ngultrum" },
  { code: "NPR", symbol: "Rs", name: "Nepalese Rupee" },
] as const;

export type SupportedCurrencyCode = (typeof SUPPORTED_CURRENCIES)[number]["code"];

export const SEO_KEYWORDS = [
  "JSR Tours and Travels",
  "Travel Agency in Panagarh",
  "Tours and Travels in Panagarh",
  "Travel Agency in Paschim Bardhaman",
  "Best Travel Agency near Durgapur",
  "Car Rental in Panagarh",
  "Taxi Service in Panagarh",
  "Darjeeling Tour Packages",
  "Sikkim Tour Packages",
  "Dooars Tour Packages",
  "Kashmir Holiday Packages",
  "West Bengal Travel Agency",
  "Customised Holiday Packages",
];
