import type { Metadata } from "next";
import { CarRentalSection } from "@/components/sections/car-rental-section";

export const metadata: Metadata = {
  title: "Car Rental & Taxi Service in Panagarh | SUV, Sedan & Tempo Traveller",
  description:
    "Book reliable Hatchbacks, Sedans, SUVs, Luxury Cars, Tempo Travellers, and Tourist Buses from Panagarh, Durgapur, and Paschim Bardhaman.",
};

export default function CarRentalPage() {
  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Car Rental in Panagarh &amp; Outstation Transfers
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            Car Rental &amp; Transportation
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Airport &amp; railway transfers, local sightseeing, family hill trips, and group coaches arranged transparently per schedule.
          </p>
        </div>
      </div>
      <CarRentalSection showFullForm />
    </>
  );
}
