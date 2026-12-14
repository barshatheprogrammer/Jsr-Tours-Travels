import type { Metadata } from "next";
import { BUSINESS_INFO } from "@/lib/business-config";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Cookie Policy for JSR Tours and Travels.",
};

export default function CookiePolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
      <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-slate-900 dark:text-white">
        Cookie Policy
      </h1>
      <p>
        {BUSINESS_INFO.brandName} uses essential browser storage and cookies to remember your selected language (English, Bengali, Hindi), currency preference, dark/light theme, saved wishlist items, package comparison list, and secure administrator session cookies.
      </p>
      <p>
        Optional Google Analytics tracking is loaded only when configured with appropriate site consent.
      </p>
    </div>
  );
}
