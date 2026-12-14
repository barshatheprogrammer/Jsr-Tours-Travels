import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, CheckCircle2, Clock, Luggage, MapPin, MessageCircle, Sun } from "lucide-react";
import { PackageCard } from "@/components/sections/package-card";
import { QuickEnquiryForm } from "@/components/sections/quick-enquiry-form";
import { Button } from "@/components/ui/button";
import { SEED_DESTINATIONS, SEED_PACKAGES } from "@/data/seed-data";
import { buildWhatsAppUrl } from "@/lib/business-config";

export async function generateStaticParams() {
  return SEED_DESTINATIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = SEED_DESTINATIONS.find((d) => d.slug === slug);
  if (!dest) return { title: "Destination Not Found" };
  return {
    title: `${dest.name} Tour Packages & Travel Guide`,
    description: `${dest.shortDescription} Best time to visit: ${dest.bestTimeToVisit}. Suggested duration: ${dest.recommendedDuration}.`,
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = SEED_DESTINATIONS.find((d) => d.slug === slug);
  if (!dest) notFound();

  const relatedPackages = SEED_PACKAGES.filter((p) => p.destinationSlug === dest.slug);

  // Fetch live weather from backend API if backend & OpenWeather key are configured
  let liveWeather: { temp: number; condition: string; humidity: number; updated: string } | null =
    null;
  try {
    const backendUrl = process.env.BACKEND_URL || "http://127.0.0.1:5000";
    const res = await fetch(
      `${backendUrl}/api/weather?q=${encodeURIComponent(dest.weatherQuery)}`,
      {
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(1500),
      }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        configured?: boolean;
        temperatureC?: number;
        condition?: string;
        humidity?: number;
        updatedAt?: string;
      };
      if (json.configured && typeof json.temperatureC === "number") {
        liveWeather = {
          temp: json.temperatureC,
          condition: json.condition || "Clear",
          humidity: json.humidity ?? 0,
          updated: json.updatedAt
            ? new Date(json.updatedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
            : "",
        };
      }
    }
  } catch {}

  return (
    <>
      <section className="relative min-h-[50vh] flex items-end bg-[#0F172A] text-white overflow-hidden">
        <Image
          src={dest.heroImage}
          alt={dest.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/60 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 pb-20 w-full">
          <div className="flex flex-wrap gap-2 mb-3">
            {dest.categories.map((c) => (
              <span
                key={c}
                className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-amber-300"
              >
                {c}
              </span>
            ))}
          </div>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold">
            {dest.name}
          </h1>
          <p className="inline-flex items-center gap-1.5 text-sm text-slate-300 mt-2">
            <MapPin className="w-4 h-4 text-emerald-400" />
            {dest.region}, {dest.country}
          </p>
        </div>
      </section>

      <QuickEnquiryForm defaultDestination={dest.name} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-[family-name:var(--font-poppins)] text-2xl font-bold">
                About {dest.name}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {dest.fullDescription}
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold">
                Popular Attractions in {dest.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dest.popularAttractions.map((spot) => (
                  <div
                    key={spot}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{spot}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold flex items-center gap-2">
                <Luggage className="w-5 h-5 text-amber-500" />
                Packing &amp; Seasonal Advice
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">{dest.seasonalAdvice}</p>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {dest.packingTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
              <h3 className="font-bold text-lg">Key Travel Facts</h3>
              <div className="space-y-3 text-sm">
                <p className="flex items-start gap-2.5">
                  <Calendar className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Best Time to Visit:</strong> {dest.bestTimeToVisit}
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Clock className="w-4.5 h-4.5 text-sky-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Recommended Duration:</strong> {dest.recommendedDuration}
                  </span>
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-4 space-y-1.5 text-xs">
                <p className="font-bold flex items-center gap-1.5 text-slate-900 dark:text-white">
                  <Sun className="w-4 h-4 text-amber-500" />
                  Current Weather ({dest.name})
                </p>
                {liveWeather ? (
                  <p className="text-slate-700 dark:text-slate-200">
                    {liveWeather.temp}°C, {liveWeather.condition} • Humidity {liveWeather.humidity}% (Updated {liveWeather.updated})
                  </p>
                ) : (
                  <p className="text-slate-500">
                    Live weather feed activates once OPENWEATHER_API_KEY is configured in server environment variables.
                  </p>
                )}
              </div>

              <div className="space-y-2 pt-2">
                <a
                  href={buildWhatsAppUrl(
                    `Hello JSR Tours and Travels! Please send customised tour package options for ${dest.name}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button variant="emerald" className="w-full">
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp {dest.name} Enquiry
                  </Button>
                </a>
                <Link href={`/book-now?destination=${encodeURIComponent(dest.name)}`} className="block">
                  <Button variant="gold" className="w-full font-bold">
                    Plan &amp; Request Quote
                  </Button>
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {relatedPackages.length > 0 && (
          <div className="space-y-6">
            <h2 className="font-[family-name:var(--font-poppins)] text-2xl font-bold">
              Suggested Tour Packages for {dest.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
