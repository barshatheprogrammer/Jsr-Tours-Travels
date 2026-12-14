"use client";

import React from "react";
import Link from "next/link";
import { GitCompare, MessageCircle, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { SEED_PACKAGES } from "@/data/seed-data";
import { buildWhatsAppUrl } from "@/lib/business-config";

export default function ComparePackagesPage() {
  const { compareSlugs, toggleComparePackage, clearCompare } = useApp();

  const selectedPackages = SEED_PACKAGES.filter((p) => compareSlugs.includes(p.slug));
  const availableToAdd = SEED_PACKAGES.filter((p) => !compareSlugs.includes(p.slug));

  const rows: Array<{ label: string; render: (p: (typeof SEED_PACKAGES)[number]) => string }> = [
    {
      label: "Package Price",
      render: (p) =>
        p.startingPriceInr ? `₹${p.startingPriceInr.toLocaleString("en-IN")}` : "Request a Quote",
    },
    { label: "Duration", render: (p) => p.durationLabel },
    { label: "Destinations Covered", render: (p) => p.destinationLocation },
    { label: "Hotel Category", render: (p) => p.hotelCategory },
    { label: "Meals", render: (p) => p.mealPlan },
    { label: "Transportation", render: (p) => p.transportationDetails },
    { label: "Sightseeing", render: (p) => p.sightseeingInfo },
    { label: "Included Activities", render: (p) => p.keyAttractions.join(", ") },
    { label: "Inclusions Summary", render: (p) => p.inclusions.slice(0, 3).join(" • ") },
    { label: "Exclusions Summary", render: (p) => p.exclusions.slice(0, 2).join(" • ") },
    { label: "Cancellation Terms", render: (p) => p.cancellationPolicy },
    { label: "Available Offers", render: () => "Ask for seasonal / group quote on WhatsApp" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600 inline-flex items-center gap-1.5">
            <GitCompare className="w-4 h-4" />
            Side-by-Side Comparison
          </span>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-4xl font-bold mt-1">
            Compare Tour Packages (Up to 3)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Evaluate duration, destinations, hotel standard, meals, transport, and inclusions side by side.
          </p>
        </div>
        {selectedPackages.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearCompare}>
            <Trash2 className="w-3.5 h-3.5" />
            Clear Selection
          </Button>
        )}
      </div>

      {/* Add package pills */}
      {selectedPackages.length < 3 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <p className="text-xs font-semibold text-slate-500">
            Add a package to compare ({selectedPackages.length}/3 selected):
          </p>
          <div className="flex flex-wrap gap-2">
            {availableToAdd.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => toggleComparePackage(p.slug)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                {p.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedPackages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            Select up to 3 tour packages above or from the Tour Packages page to compare them.
          </p>
          <Link href="/packages">
            <Button variant="emerald">Browse Tour Packages</Button>
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#0F172A] text-white">
                <th className="p-4 text-xs uppercase tracking-wider font-semibold w-48">Feature</th>
                {selectedPackages.map((pkg) => (
                  <th key={pkg.slug} className="p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link href={`/packages/${pkg.slug}`} className="font-bold text-sm hover:text-amber-300">
                          {pkg.title}
                        </Link>
                        <p className="text-xs text-slate-300 font-normal mt-0.5">{pkg.durationLabel}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleComparePackage(pkg.slug)}
                        className="text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs sm:text-sm">
              {rows.map((row) => {
                const values = selectedPackages.map((p) => row.render(p));
                const allSame = values.every((v) => v === values[0]);
                return (
                  <tr
                    key={row.label}
                    className={
                      !allSame && selectedPackages.length > 1
                        ? "bg-amber-50/40 dark:bg-amber-950/15"
                        : ""
                    }
                  >
                    <td className="p-4 font-semibold text-slate-800 dark:text-slate-200 align-top">
                      {row.label}
                      {!allSame && selectedPackages.length > 1 && (
                        <span className="block text-[10px] text-amber-600 font-normal">Differs</span>
                      )}
                    </td>
                    {selectedPackages.map((pkg, idx) => (
                      <td key={pkg.slug} className="p-4 text-slate-600 dark:text-slate-300 align-top">
                        {values[idx]}
                      </td>
                    ))}
                  </tr>
                );
              })}
              <tr>
                <td className="p-4 font-semibold">Actions</td>
                {selectedPackages.map((pkg) => (
                  <td key={pkg.slug} className="p-4 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/book-now?package=${pkg.slug}`}>
                        <Button variant="gold" size="sm" className="font-bold">
                          Enquire / Book
                        </Button>
                      </Link>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello JSR Tours and Travels! I compared packages and want a quote for ${pkg.title} (${pkg.durationLabel}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="emerald" size="sm">
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </Button>
                      </a>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
