import type { Metadata } from "next";
import { PackagesSection } from "@/components/sections/packages-section";

export const metadata: Metadata = {
  title: "Tour Packages | Darjeeling, Sikkim, Dooars, Kashmir, Goa & Bhutan",
  description:
    "Browse and filter customisable domestic & international tour packages from JSR Tours and Travels, Panagarh.",
};

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Editable Holiday Templates
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            Tour Packages
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Filter by duration, category, travel season, or domestic/international scope, compare up to 3 packages side by side, or download printable PDF brochures.
          </p>
        </div>
      </div>
      <PackagesSection initialQuery={sp.q || ""} />
    </>
  );
}
