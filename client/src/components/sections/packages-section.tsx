"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { GitCompare, Search, SlidersHorizontal, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PackageCard } from "@/components/sections/package-card";
import { Button } from "@/components/ui/button";
import { SEED_PACKAGES } from "@/data/seed-data";
import { PACKAGE_CATEGORIES } from "@/lib/business-config";

export function PackagesSection({
  featuredOnly = false,
  initialQuery = "",
}: {
  featuredOnly?: boolean;
  initialQuery?: string;
}) {
  const { compareSlugs, clearCompare } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("All");
  const [durationFilter, setDurationFilter] = useState("All");
  const [travelMonth, setTravelMonth] = useState("Any Month");
  const [scopeFilter, setScopeFilter] = useState<"All" | "Domestic" | "International">("All");
  const [sortBy, setSortBy] = useState<"featured" | "duration_asc" | "duration_desc">("featured");

  const filtered = useMemo(() => {
    const base = featuredOnly
      ? SEED_PACKAGES.filter((p) => p.isFeatured)
      : SEED_PACKAGES;

    const q = query.trim().toLowerCase();
    const list = base.filter((p) => {
      if (q) {
        const match =
          p.title.toLowerCase().includes(q) ||
          p.destinationLocation.toLowerCase().includes(q) ||
          p.keyAttractions.some((a) => a.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (category !== "All" && !p.categories.includes(category)) return false;
      if (scopeFilter === "Domestic" && p.isInternational) return false;
      if (scopeFilter === "International" && !p.isInternational) return false;
      if (durationFilter === "short" && p.durationNights > 3) return false;
      if (durationFilter === "medium" && (p.durationNights < 4 || p.durationNights > 5)) return false;
      if (durationFilter === "long" && p.durationNights < 6) return false;
      return true;
    });

    if (sortBy === "duration_asc") {
      return [...list].sort((a, b) => a.durationDays - b.durationDays);
    }
    if (sortBy === "duration_desc") {
      return [...list].sort((a, b) => b.durationDays - a.durationDays);
    }
    return list;
  }, [featuredOnly, query, category, durationFilter, scopeFilter, sortBy]);

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setDurationFilter("All");
    setTravelMonth("Any Month");
    setScopeFilter("All");
    setSortBy("featured");
  };

  return (
    <section id="featured-packages" className="py-16 sm:py-20 bg-slate-100/70 dark:bg-slate-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              {featuredOnly ? "Six Featured Tour Packages" : "Tour Package Explorer"}
            </span>
            <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
              {featuredOnly
                ? "Curated Holiday Templates Ready to Customise"
                : "Search & Compare Tour Packages"}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
              Durations and itineraries shown below are editable templates—request a personalised quote tailored to your dates, group size, and hotel tier.
            </p>
          </div>

          {featuredOnly && (
            <Link href="/packages">
              <Button variant="outline">Browse All Packages</Button>
            </Link>
          )}
        </div>

        {/* Smart Filters (Full explorer mode) */}
        {!featuredOnly && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 mb-8 space-y-4 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search destination, package, or attraction..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <select
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value)}
                aria-label="Filter by duration"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
              >
                <option value="All">Any Duration</option>
                <option value="short">Up to 3 Nights (Weekend)</option>
                <option value="medium">4 – 5 Nights</option>
                <option value="long">6+ Nights</option>
              </select>

              <select
                value={travelMonth}
                onChange={(e) => setTravelMonth(e.target.value)}
                aria-label="Preferred travel month"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
              >
                <option>Any Month</option>
                <option>March – May (Spring/Summer)</option>
                <option>June – September (Monsoon)</option>
                <option>October – December (Autumn/Winter)</option>
                <option>January – February (Snow/Beach)</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort packages"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
              >
                <option value="featured">Sort: Recommended</option>
                <option value="duration_asc">Duration: Shortest First</option>
                <option value="duration_desc">Duration: Longest First</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {["All", ...PACKAGE_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      category === cat
                        ? "bg-[#0F172A] text-white dark:bg-emerald-600"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {(["All", "Domestic", "International"] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setScopeFilter(sc)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      scopeFilter === sc
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {sc}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Compare Summary Banner */}
        {compareSlugs.length > 0 && (
          <div className="mb-6 rounded-2xl bg-[#0F172A] text-white p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2.5 text-sm">
              <GitCompare className="w-5 h-5 text-amber-400" />
              <span>
                <strong>{compareSlugs.length} of 3</strong> packages selected for side-by-side comparison.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/compare">
                <Button variant="gold" size="sm" className="font-bold">
                  Compare Side by Side
                </Button>
              </Link>
              <button
                type="button"
                onClick={clearCompare}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 cursor-pointer"
                aria-label="Clear comparison"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Package Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              No tour packages matched your filter criteria.
            </p>
            <p className="text-xs text-slate-500">
              Try clearing filters or use our Customised Trip Planner to build a bespoke itinerary.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={resetFilters}>
                Clear All Filters
              </Button>
              <Link href="/trip-planner">
                <Button variant="emerald">Open AI Trip Planner</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
