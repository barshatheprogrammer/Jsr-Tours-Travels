"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  Car,
  Check,
  Clock,
  Download,
  GitCompare,
  Heart,
  MapPin,
  MessageCircle,
  Utensils,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/business-config";
import { downloadPackageBrochurePdf } from "@/lib/pdf-brochure";
import type { TourPackage } from "@/types/travel";

export function PackageCard({ pkg }: { pkg: TourPackage }) {
  const {
    wishlistPackages,
    togglePackageWishlist,
    compareSlugs,
    toggleComparePackage,
    t,
  } = useApp();
  const [downloading, setDownloading] = useState(false);
  const [compareNote, setCompareNote] = useState<string | null>(null);

  const isWishlisted = wishlistPackages.includes(pkg.slug);
  const isCompared = compareSlugs.includes(pkg.slug);

  const handleBrochure = async () => {
    setDownloading(true);
    try {
      await downloadPackageBrochurePdf(pkg);
    } finally {
      setDownloading(false);
    }
  };

  const handleCompare = () => {
    const res = toggleComparePackage(pkg.slug);
    if (res.limitReached) {
      setCompareNote("You can compare up to 3 packages at once.");
      setTimeout(() => setCompareNote(null), 2500);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    `Hello JSR Tours and Travels! I am interested in "${pkg.title}" (${pkg.durationLabel}). Please share available customisation options and a quotation.`
  );

  return (
    <article className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col">
      {/* Image Header */}
      <div className="relative h-52 overflow-hidden">
        <Image
          src={pkg.heroImage}
          alt={pkg.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/20" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0F172A]/85 backdrop-blur-sm text-white text-[11px] font-semibold">
            <Clock className="w-3 h-3 text-amber-400" />
            {pkg.durationLabel}
          </span>
          {pkg.isSuggestedTemplate && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-600/90 text-white text-[10px] font-semibold">
              Editable Suggestion
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => togglePackageWishlist(pkg.slug)}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:scale-110 transition-transform shadow-sm cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
        </button>

        <div className="absolute bottom-3 left-3 right-3 text-white">
          <p className="inline-flex items-center gap-1 text-xs text-amber-300 font-medium">
            <MapPin className="w-3.5 h-3.5" />
            {pkg.destinationLocation}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <h3 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-slate-900 dark:text-white leading-snug">
            <Link href={`/packages/${pkg.slug}`} className="hover:text-emerald-600 transition-colors">
              {pkg.title}
            </Link>
          </h3>

          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {pkg.shortSummary}
          </p>

          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-1">
            <div className="flex items-start gap-2">
              <BedDouble className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{pkg.hotelCategory}</span>
            </div>
            <div className="flex items-start gap-2">
              <Car className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{pkg.transportationDetails}</span>
            </div>
            <div className="flex items-start gap-2">
              <Utensils className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{pkg.mealPlan}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 pt-1">
            {pkg.keyAttractions.slice(0, 3).map((attr) => (
              <span
                key={attr}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px]"
              >
                {attr}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Pricing
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {pkg.startingPriceInr
                  ? `₹${pkg.startingPriceInr.toLocaleString("en-IN")}`
                  : t("pkg.requestQuote")}
              </p>
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isCompared}
                onChange={handleCompare}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <GitCompare className="w-3.5 h-3.5 text-sky-600" />
              <span>{isCompared ? "Comparing" : "Compare"}</span>
            </label>
          </div>

          {compareNote && <p className="text-[11px] text-amber-600 font-medium">{compareNote}</p>}

          <div className="grid grid-cols-2 gap-2">
            <Link href={`/packages/${pkg.slug}`} className="min-w-0">
              <Button variant="outline" size="sm" className="w-full px-2 text-[11px] sm:text-xs">
                <span className="truncate">{t("pkg.viewDetails")}</span>
              </Button>
            </Link>
            <Link href={`/book-now?package=${pkg.slug}`} className="min-w-0">
              <Button variant="gold" size="sm" className="w-full px-2 text-[11px] sm:text-xs font-bold">
                <span className="truncate">{t("pkg.bookNow")}</span>
              </Button>
            </Link>
            <button
              type="button"
              onClick={handleBrochure}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-1.5 h-8.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer min-w-0"
            >
              {downloading ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
              <span className="truncate">{downloading ? "PDF Ready" : "Brochure"}</span>
            </button>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="min-w-0">
              <Button variant="emerald" size="sm" className="w-full px-2 text-[11px] sm:text-xs">
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </Button>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
