import type { Metadata } from "next";
import { BUSINESS_INFO } from "@/lib/business-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for JSR Tours and Travels.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
      <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-slate-900 dark:text-white">
        Privacy Policy
      </h1>
      <p>
        {BUSINESS_INFO.brandName} ({BUSINESS_INFO.address}) respects your privacy and processes customer enquiry and booking information solely to prepare travel quotations, coordinate bookings, and provide customer support.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Information We Collect</h2>
      <p>
        When you submit an enquiry, callback request, review, or newsletter signup, we collect only the details you provide (such as your name, mobile number, email address, travel dates, and itinerary preferences) along with explicit communication consent.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. How Information Is Used</h2>
      <p>
        Your contact details are used strictly to communicate quotations, itinerary updates, and travel support. Newsletter emails include an instant unsubscribe mechanism. We do not sell customer data to third-party marketers.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Data Protection &amp; Contact</h2>
      <p>
        Payment card details are never stored on our servers. To request access, correction, or deletion of your enquiry records, email{" "}
        <a href={BUSINESS_INFO.emailHref} className="text-emerald-600 underline">
          {BUSINESS_INFO.email}
        </a>{" "}
        or call {BUSINESS_INFO.phoneDisplay}.
      </p>
    </div>
  );
}
