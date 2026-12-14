import type { Metadata } from "next";
import { AiTripPlanner } from "@/components/sections/ai-trip-planner";
import { TravelUtilitiesSection } from "@/components/sections/travel-utilities-section";

export const metadata: Metadata = {
  title: "JSR Travel Assistant | AI-Powered Personalised Trip Planner",
  description:
    "Plan a personalised day-by-day trip itinerary with JSR Travel Assistant and request a custom quotation on WhatsApp.",
};

export default function TripPlannerPage() {
  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
            Intelligent Travel Planning
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            JSR Travel Assistant
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Build a personalised itinerary draft tailored to your starting location, travel dates, group size, and interests.
          </p>
        </div>
      </div>
      <AiTripPlanner />
      <TravelUtilitiesSection />
    </>
  );
}
