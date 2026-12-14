import type { Metadata } from "next";
import { ContactSection } from "@/components/sections/contact-section";
import { ServicesSection } from "@/components/sections/services-section";

export const metadata: Metadata = {
  title: "Travel Services | Holiday Planning, Car Rental & Transfers",
  description:
    "Explore all 14 travel services from JSR Tours and Travels: domestic & international tours, customised holidays, car rental, airport/rail transfers, and group management.",
};

export default function ServicesPage() {
  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Full-Service Travel Desk
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            Our Travel Services
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            From customised family vacations and honeymoon escapes to corporate transport and pilgrimage journeys.
          </p>
        </div>
      </div>
      <ServicesSection />
      <ContactSection />
    </>
  );
}
