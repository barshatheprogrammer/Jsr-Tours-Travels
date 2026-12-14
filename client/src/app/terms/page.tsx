import type { Metadata } from "next";
import { BUSINESS_INFO } from "@/lib/business-config";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms and Conditions for JSR Tours and Travels.",
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
      <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-slate-900 dark:text-white">
        Terms and Conditions
      </h1>
      <p>
        These Terms govern travel enquiries, suggested itineraries, provisional reservations, and confirmed bookings handled by {BUSINESS_INFO.brandName}.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Enquiry vs Confirmed Booking</h2>
      <p>
        Submitting an online enquiry or generating an AI Trip Planner draft does not guarantee room availability or pricing. Bookings are confirmed only after a written quotation is approved and agreed advance/full payment is verified.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Identification &amp; Permits</h2>
      <p>
        Travellers must carry valid original government-issued photo identification. Special region permits (such as Sikkim Nathula/Tsomgo or Bhutan SDF entry) depend on government regulations and valid documentation.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Force Majeure &amp; Route Adjustments</h2>
      <p>
        Mountain routes, weather conditions, and forest safari closures may require itinerary adjustments in the interest of safety.
      </p>
    </div>
  );
}
