"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Facebook,
  HelpCircle,
  Heart,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Share2,
  ShieldCheck,
  Sun,
  Utensils,
  XCircle,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PackageCard } from "@/components/sections/package-card";
import { Button } from "@/components/ui/button";
import { BUSINESS_INFO, buildWhatsAppUrl } from "@/lib/business-config";
import { downloadPackageBrochurePdf } from "@/lib/pdf-brochure";
import type { TourPackage } from "@/types/travel";

export function PackageDetailClient({
  pkg,
  related,
}: {
  pkg: TourPackage;
  related: TourPackage[];
}) {
  const { wishlistPackages, togglePackageWishlist } = useApp();
  const [activeImage, setActiveImage] = useState(pkg.heroImage);
  const [selectedDay, setSelectedDay] = useState(1);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [weather, setWeather] = useState<{
    configured: boolean;
    temperatureC?: number;
    condition?: string;
    humidity?: number;
    updatedAt?: string;
  } | null>(null);

  const isWishlisted = wishlistPackages.includes(pkg.slug);
  const pageUrl = `${BUSINESS_INFO.domain}/packages/${pkg.slug}`;

  useEffect(() => {
    fetch(`/api/weather?q=${encodeURIComponent(pkg.destinationLocation.split(",")[0])}`)
      .then((r) => r.json())
      .then(setWeather)
      .catch(() => {});
  }, [pkg.destinationLocation]);

  const handleBrochure = async () => {
    setDownloading(true);
    try {
      await downloadPackageBrochurePdf(pkg);
    } finally {
      setDownloading(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: pkg.title,
          text: `${pkg.title} (${pkg.durationLabel}) — ${BUSINESS_INFO.brandName}`,
          url: window.location.href,
        });
      } catch {}
    } else {
      copyLink();
    }
  };

  const activeDayData = pkg.itinerary.find((d) => d.dayNumber === selectedDay) || pkg.itinerary[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        <Link href="/packages" className="hover:text-emerald-600">Tour Packages</Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-slate-200 font-semibold">{pkg.title}</span>
      </nav>

      {/* Gallery + Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-3">
            <div className="relative h-72 sm:h-[420px] rounded-3xl overflow-hidden bg-slate-900 shadow-lg">
              <Image
                src={activeImage}
                alt={pkg.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 65vw"
                className="object-cover"
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-[#0F172A]/85 text-amber-300 text-xs font-bold inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {pkg.durationLabel}
                </span>
                {pkg.isSuggestedTemplate && (
                  <span className="px-3 py-1 rounded-full bg-emerald-600/90 text-white text-xs font-semibold">
                    Editable Suggested Itinerary
                  </span>
                )}
              </div>
            </div>

            {pkg.galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {pkg.galleryImages.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                      activeImage === img ? "border-emerald-500" : "border-transparent opacity-75"
                    }`}
                  >
                    <Image src={img} alt={pkg.title} fill sizes="100px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Overview */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <MapPin className="w-4 h-4" />
                  {pkg.destinationLocation}
                </p>
                <h1 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
                  {pkg.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => togglePackageWishlist(pkg.slug)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
                {isWishlisted ? "Saved" : "Save"}
              </button>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {pkg.overview}
            </p>

            {/* Quick Facts Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-start gap-2.5">
                <BedDouble className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Accommodation</p>
                  <p className="text-slate-600 dark:text-slate-300">{pkg.hotelCategory}</p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-start gap-2.5">
                <Car className="w-4.5 h-4.5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Transportation</p>
                  <p className="text-slate-600 dark:text-slate-300">{pkg.transportationDetails}</p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-start gap-2.5">
                <Utensils className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Meal Plan</p>
                  <p className="text-slate-600 dark:text-slate-300">{pkg.mealPlan}</p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-start gap-2.5">
                <Navigation className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Distance &amp; Pickup</p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {pkg.distanceFromPanagarh} • {pkg.pickupDropInfo}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Itinerary Timeline */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <h2 className="font-[family-name:var(--font-poppins)] text-xl sm:text-2xl font-bold">
              Interactive Day-by-Day Itinerary
            </h2>

            <div className="flex flex-wrap gap-2">
              {pkg.itinerary.map((d) => (
                <button
                  key={d.dayNumber}
                  type="button"
                  onClick={() => setSelectedDay(d.dayNumber)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    selectedDay === d.dayNumber
                      ? "bg-[#0F172A] text-white dark:bg-emerald-600"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  Day {d.dayNumber}
                </button>
              ))}
            </div>

            {activeDayData && (
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-5 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Day {activeDayData.dayNumber} Focus
                </p>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {activeDayData.title}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeDayData.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {activeDayData.highlights.map((h) => (
                    <span
                      key={h}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 text-xs font-medium border border-emerald-200 dark:border-slate-700"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Full Timeline List */}
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              {pkg.itinerary.map((day) => (
                <div key={day.dayNumber} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {day.dayNumber}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{day.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{day.description}</p>
                    {day.overnightStay && (
                      <p className="text-xs text-slate-400">Overnight Stay: {day.overnightStay}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inclusions, Exclusions & Optional Activities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h3 className="font-bold text-base flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
                Inclusions
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {pkg.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h3 className="font-bold text-base flex items-center gap-2 text-rose-600">
                <XCircle className="w-5 h-5" />
                Exclusions
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {pkg.exclusions.map((exc) => (
                  <li key={exc} className="flex items-start gap-2">
                    <span className="text-rose-500 font-bold">•</span>
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Policies, Guidelines & FAQs */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="font-bold text-base flex items-center gap-2">
                <Info className="w-4.5 h-4.5 text-sky-600" />
                Travel Guidelines &amp; Cancellation Policy
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                {pkg.travelGuidelines.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-xl">
                <strong>Cancellation &amp; Refund Policy:</strong> {pkg.cancellationPolicy}
              </p>
            </div>

            {/* Enquiry vs Provisional vs Confirmed */}
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 space-y-1.5 text-xs">
              <p className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Understanding Booking Stages
              </p>
              <p className="text-amber-800 dark:text-amber-300">
                <strong>1. Enquiry:</strong> Free quotation request with no commitment.{" "}
                <strong>2. Provisional Reservation:</strong> Temporary hold offered when checking availability.{" "}
                <strong>3. Confirmed Booking:</strong> Issued only after written quotation acceptance and verified payment.
              </p>
            </div>

            {pkg.faqs.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <HelpCircle className="w-4.5 h-4.5 text-emerald-600" />
                  Package FAQs
                </h3>
                {pkg.faqs.map((f) => (
                  <div key={f.question} className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 text-xs sm:text-sm">
                    <p className="font-bold text-slate-900 dark:text-white">{f.question}</p>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">{f.answer}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Booking Enquiry Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Package Quotation
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {pkg.startingPriceInr
                  ? `₹${pkg.startingPriceInr.toLocaleString("en-IN")}`
                  : "Request a Quote"}
              </p>
              <p className="text-xs text-slate-500 mt-1">{pkg.priceDisplayNote}</p>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 border-t border-b border-slate-100 dark:border-slate-800 py-3">
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Best Time: {pkg.bestTimeToVisit}</span>
              </p>
              <p className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-500" />
                <span>
                  {weather?.configured && weather.temperatureC !== undefined
                    ? `Live Weather: ${weather.temperatureC}°C, ${weather.condition}`
                    : "Weather: Configure OPENWEATHER_API_KEY for live reading"}
                </span>
              </p>
            </div>

            <div className="space-y-2.5">
              <Link href={`/book-now?package=${pkg.slug}`} className="block">
                <Button variant="gold" size="lg" className="w-full font-bold">
                  Proceed to Booking Enquiry
                </Button>
              </Link>
              <a
                href={buildWhatsAppUrl(
                  `Hello JSR Tours and Travels! I would like a quotation for "${pkg.title}" (${pkg.durationLabel}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button variant="emerald" size="lg" className="w-full">
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Enquiry
                </Button>
              </a>
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={handleBrochure}
                disabled={downloading}
              >
                <Download className="w-4 h-4" />
                {downloading ? "Generating PDF..." : "Download PDF Brochure"}
              </Button>
            </div>

            {/* Social Sharing */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 mb-2">Share This Package</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${pkg.title} - ${pageUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 hover:bg-emerald-100"
                  aria-label="Share on WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 hover:bg-sky-100"
                  aria-label="Share on Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(pkg.title)}&body=${encodeURIComponent(pageUrl)}`}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  aria-label="Share via Email"
                >
                  <Mail className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy Link"}
                </button>
                <button
                  type="button"
                  onClick={nativeShare}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                  aria-label="Native share"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Packages */}
      {related.length > 0 && (
        <div className="space-y-6 pt-4">
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl font-bold">
            Related Tour Packages
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
