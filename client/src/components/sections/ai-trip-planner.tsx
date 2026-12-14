"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Download,
  Loader2,
  MessageCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEED_DESTINATIONS } from "@/data/seed-data";
import { buildWhatsAppUrl } from "@/lib/business-config";
import { getTodayIstDateString } from "@/lib/emailjs";

interface GeneratedPlan {
  title: string;
  summary: string;
  recommendedDuration: string;
  budgetNote: string;
  days: Array<{ dayNumber: number; title: string; activities: string[] }>;
  travelTips: string[];
}

export function AiTripPlanner() {
  const todayStr = getTodayIstDateString();
  const [destination, setDestination] = useState("Darjeeling");
  const [startingLocation, setStartingLocation] = useState("Panagarh, West Bengal");
  const [startDate, setStartDate] = useState("");
  const [days, setDays] = useState("4");
  const [travellers, setTravellers] = useState("4");
  const [budget, setBudget] = useState("Flexible / Request Quote");
  const [hotelPreference, setHotelPreference] = useState("Deluxe");
  const [transportPreference, setTransportPreference] = useState("Private SUV / Sedan");
  const [interests, setInterests] = useState<string[]>(["Scenic Mountains", "Family Friendly"]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [result, setResult] = useState<{
    disclaimer: string;
    plan: GeneratedPlan;
  } | null>(null);

  const interestChoices = [
    "Scenic Mountains",
    "Beaches & Relaxation",
    "Wildlife & Nature",
    "Heritage & Culture",
    "Family Friendly",
    "Honeymoon Romantic",
    "Pilgrimage",
  ];

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const generatePlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const res = await fetch("/api/ai-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          startingLocation,
          startDate,
          days: Number(days) || 4,
          travellers: Number(travellers) || 2,
          budget,
          interests: interests.length > 0 ? interests : ["Sightseeing"],
          hotelPreference,
          transportPreference,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not generate itinerary.");
      } else {
        setResult({ disclaimer: data.disclaimer, plan: data.plan });
      }
    } catch {
      setError("Network error while building trip plan.");
    } finally {
      setLoading(false);
    }
  };

  const saveItinerary = () => {
    if (!result) return;
    try {
      localStorage.setItem("jsr_saved_itinerary", JSON.stringify(result.plan));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch {}
  };

  const downloadItineraryText = () => {
    if (!result) return;
    const text = [
      `JSR TOURS AND TRAVELS — JSR TRAVEL ASSISTANT SUGGESTION`,
      result.plan.title,
      `Duration: ${result.plan.recommendedDuration}`,
      `Summary: ${result.plan.summary}`,
      `Note: ${result.disclaimer}`,
      "",
      ...result.plan.days.map(
        (d) => `Day ${d.dayNumber}: ${d.title}\n${d.activities.map((a) => `  - ${a}`).join("\n")}`
      ),
      "",
      `Travel Tips:\n${result.plan.travelTips.map((t) => `  - ${t}`).join("\n")}`,
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jsr-suggested-itinerary-${destination.toLowerCase().replace(/\s+/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="ai-trip-planner" className="py-16 sm:py-20 bg-slate-100/70 dark:bg-slate-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-600">
            <Sparkles className="w-4 h-4" />
            JSR Travel Assistant
          </span>
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
            AI-Powered Personalised Trip Planner
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            Enter your preferences to generate a suggested day-by-day travel draft, then share it directly with JSR Tours and Travels for an official quotation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Preferences Form */}
          <form
            onSubmit={generatePlan}
            className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Destination *</label>
                <input
                  list="planner-dests"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
                <datalist id="planner-dests">
                  {SEED_DESTINATIONS.map((d) => (
                    <option key={d.slug} value={d.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Starting Location *</label>
                <input
                  required
                  value={startingLocation}
                  onChange={(e) => setStartingLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Start Date</label>
                <input
                  type="date"
                  min={todayStr}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Days</label>
                  <input
                    type="number"
                    min={1}
                    max={21}
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Travellers</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={travellers}
                    onChange={(e) => setTravellers(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Hotel Preference</label>
                <select
                  value={hotelPreference}
                  onChange={(e) => setHotelPreference(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                >
                  <option>Standard / Budget</option>
                  <option>Deluxe</option>
                  <option>Super Deluxe / Resort</option>
                  <option>Premium / Heritage</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Transport Preference</label>
                <select
                  value={transportPreference}
                  onChange={(e) => setTransportPreference(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                >
                  <option>Private Sedan</option>
                  <option>Private SUV / Sedan</option>
                  <option>Tempo Traveller (Group)</option>
                  <option>Train / Flight + Local Cab</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Budget Preference</label>
              <input
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Travel Interests</label>
              <div className="flex flex-wrap gap-1.5">
                {interestChoices.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      interests.includes(item)
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <Button type="submit" variant="sky" size="lg" className="w-full font-bold" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Suggested Itinerary...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Suggested Itinerary
                </>
              )}
            </Button>
          </form>

          {/* Output Panel */}
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm min-h-[380px]">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 flex items-center justify-center">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  Your Suggested Itinerary Will Appear Here
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md">
                  Adjust destination, duration, hotel preference, and interests on the left, then click Generate. You can regenerate, save, download, or request an official quote.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                  <strong>Suggestion Notice:</strong> {result.disclaimer}
                </div>

                <div>
                  <h3 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-slate-900 dark:text-white">
                    {result.plan.title}
                  </h3>
                  <p className="text-xs text-emerald-600 font-semibold mt-0.5">
                    Recommended Duration: {result.plan.recommendedDuration}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                    {result.plan.summary}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{result.plan.budgetNote}</p>
                </div>

                <div className="space-y-3">
                  {result.plan.days.map((d) => (
                    <div
                      key={d.dayNumber}
                      className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4"
                    >
                      <p className="text-xs font-bold text-emerald-600">Day {d.dayNumber}</p>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                        {d.title}
                      </h4>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                        {d.activities.map((act, idx) => (
                          <li key={idx}>{act}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => generatePlan()}>
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate
                  </Button>
                  <Button variant="outline" size="sm" onClick={saveItinerary}>
                    {savedNotice ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                    {savedNotice ? "Saved in Browser" : "Save Itinerary"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={downloadItineraryText}>
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </Button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello JSR Tours and Travels! I generated a suggested ${days}-day itinerary for ${destination} starting from ${startingLocation} (${travellers} travellers, ${hotelPreference} hotel, ${transportPreference}). Please share a customised quotation.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="emerald" size="sm">
                      <MessageCircle className="w-3.5 h-3.5" />
                      Share on WhatsApp
                    </Button>
                  </a>
                  <Link
                    href={`/book-now?source=trip_planner&destination=${encodeURIComponent(destination)}&travelDate=${encodeURIComponent(startDate)}&travellers=${encodeURIComponent(travellers)}&pickup=${encodeURIComponent(startingLocation)}&notes=${encodeURIComponent(`AI Trip Planner (${days} days): ${result.plan.title} | Hotel: ${hotelPreference} | Transport: ${transportPreference} | Budget: ${budget} | Interests: ${interests.join(", ")}`)}`}
                  >
                    <Button variant="gold" size="sm" className="font-bold">
                      Request Customised Quote
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
