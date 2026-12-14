import type { Metadata } from "next";
import { AboutSection } from "@/components/sections/about-section";
import { ContactSection } from "@/components/sections/contact-section";
import { WhyChooseSection } from "@/components/sections/trust-highlights";

export const metadata: Metadata = {
  title: "About Us | Travel Agency in Panagarh, West Bengal",
  description:
    "Learn about JSR Tours and Travels, based in Panagarh, Darjeeling More, Paschim Bardhaman — personalised holiday planning, transparent communication, and dependable travel support.",
};

export default function AboutPage() {
  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Your Journey, Our Responsibility.
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            About JSR Tours and Travels
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Serving travellers from Panagarh, Durgapur, Paschim Bardhaman, and across India with personalised holiday packages and comfortable transport.
          </p>
        </div>
      </div>
      <AboutSection />
      <WhyChooseSection />
      <ContactSection />
    </>
  );
}
