"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, MapPin, MessageCircle, Search, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEED_DESTINATIONS } from "@/data/seed-data";
import { buildWhatsAppUrl, DESTINATION_CATEGORIES } from "@/lib/business-config";

export function DestinationsSection({ showAll = false }: { showAll?: boolean }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_DESTINATIONS.filter((d) => {
      const matchesCat =
        selectedCategory === "All" || d.categories.includes(selectedCategory);
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.popularAttractions.some((a) => a.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, query]);

  const displayed = showAll ? filtered : filtered.slice(0, 9);

  return (
    <section id="destinations" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Explore Destinations
          </span>
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
            Popular Destinations Across India &amp; Bhutan
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
            From Eastern Himalayan hills in Darjeeling, Gangtok, and Dooars to Kashmir, Goa, Kerala, Rajasthan, Andaman, and Bhutan.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destination or spot..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {["All", ...DESTINATION_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === cat
                ? "bg-[#0F172A] text-white dark:bg-emerald-600"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {displayed.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-2">
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            No destinations matched your current filter.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((dest) => (
            <article
              key={dest.id}
              className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
            >
              <div className="relative h-52 overflow-hidden">
                <Image
                  src={dest.heroImage}
                  alt={`${dest.name} travel destination`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {dest.region}, {dest.country}
                  </p>
                  <h3 className="font-[family-name:var(--font-poppins)] text-xl font-bold">
                    {dest.name}
                  </h3>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {dest.shortDescription}
                  </p>
                  <div className="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        <strong>Best Time:</strong> {dest.bestTimeToVisit}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span>
                        <strong>Suggested Stay:</strong> {dest.recommendedDuration}
                      </span>
                    </p>
                    <p className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Live weather shown on destination page when API configured</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {dest.popularAttractions.slice(0, 3).map((spot) => (
                      <span
                        key={spot}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
                      >
                        {spot}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Link href={`/destinations/${dest.slug}`}>
                    <Button variant="outline" size="sm" className="w-full">
                      Explore
                    </Button>
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello JSR Tours and Travels! Please share tour options and a quote for ${dest.name}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="emerald" size="sm" className="w-full">
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </Button>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {!showAll && (
        <div className="mt-8 text-center">
          <Link href="/destinations">
            <Button variant="default" size="lg">
              View All {SEED_DESTINATIONS.length} Destinations
            </Button>
          </Link>
        </div>
      )}
    </section>
  );
}
