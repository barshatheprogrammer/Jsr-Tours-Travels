import type { Metadata } from "next";
import { ContactSection } from "@/components/sections/contact-section";
import { FaqSection } from "@/components/sections/faq-section";

export const metadata: Metadata = {
  title: "Contact Us | JSR Tours and Travels Panagarh",
  description:
    "Contact JSR Tours and Travels at Panagarh, Darjeeling More, Paschim Bardhaman – 713148. Call or WhatsApp +91 7679829350 or email jsrbrother4@gmail.com.",
};

export default function ContactPage() {
  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Panagarh, Paschim Bardhaman
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Call, WhatsApp, request a callback, or get directions to Panagarh, Darjeeling More.
          </p>
        </div>
      </div>
      <ContactSection />
      <FaqSection />
    </>
  );
}
