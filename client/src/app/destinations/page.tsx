import type { Metadata } from "next";
import { DestinationsSection } from "@/components/sections/destinations-section";
import { QuickEnquiryForm } from "@/components/sections/quick-enquiry-form";

export const metadata: Metadata = {
  title: "Popular Destinations | Darjeeling, Sikkim, Kashmir, Goa & Bhutan",
  description:
    "Explore 15 curated destinations including Darjeeling, Sikkim, Gangtok, Kalimpong, Dooars, Digha, Mandarmani, Puri, Kashmir, Himachal, Goa, Rajasthan, Kerala, Andaman & Bhutan.",
};

export default function DestinationsPage() {
  return (
    <>
      <div className="bg-[#0F172A] text-white py-14 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            15 Curated Destinations
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            Explore Destinations
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Filter by mountains, beaches, adventure, pilgrimage, honeymoon, family holidays, or international travel.
          </p>
        </div>
      </div>
      <QuickEnquiryForm />
      <DestinationsSection showAll />
    </>
  );
}
