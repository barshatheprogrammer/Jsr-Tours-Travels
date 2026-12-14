import type { Metadata } from "next";
import { GallerySection } from "@/components/sections/gallery-section";

export const metadata: Metadata = {
  title: "Travel Gallery | Mountains, Beaches, Wildlife & Road Trips",
  description:
    "Explore inspiring travel photography across Darjeeling, Kashmir, Sikkim, Dooars, Kerala, Rajasthan, Andaman, and Bhutan.",
};

export default function GalleryPage() {
  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Curated Travel Moments
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            Travel Gallery
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Click any image to open the full-screen lightbox with zoom and slideshow controls.
          </p>
        </div>
      </div>
      <GallerySection />
    </>
  );
}
