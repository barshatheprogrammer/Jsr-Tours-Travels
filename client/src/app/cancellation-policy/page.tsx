import type { Metadata } from "next";
import { BUSINESS_INFO } from "@/lib/business-config";

export const metadata: Metadata = {
  title: "Cancellation and Refund Policy",
  description: "Cancellation and Refund Policy for JSR Tours and Travels.",
};

export default function CancellationPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
      <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-slate-900 dark:text-white">
        Cancellation and Refund Policy
      </h1>
      <p>
        {BUSINESS_INFO.brandName} communicates exact hotel, transport, airline, rail, and permit cancellation rules in writing before you confirm any payment.
      </p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Free Enquiry Stage</h2>
      <p>Enquiries with no advance payment carry zero cancellation fee.</p>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Confirmed Bookings</h2>
      <p>
        Refund eligibility depends on the notice period prior to departure and non-refundable supplier commitments (such as peak-season hotels, forest safari permits, or air/rail tickets). Approved refunds are processed back to the original payment method within standard banking timelines.
      </p>
    </div>
  );
}
