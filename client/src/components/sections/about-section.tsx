import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Compass, Eye, HeartHandshake, MapPin } from "lucide-react";
import { JsrLogo } from "@/components/brand/jsr-logo";
import { Button } from "@/components/ui/button";
import { BUSINESS_INFO } from "@/lib/business-config";

export function AboutSection({ compact = false }: { compact?: boolean }) {
  return (
    <section id="about" className="py-16 sm:py-20 bg-slate-100/70 dark:bg-slate-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-xl">
          <Image
            src="/images/dest-gangtok.jpg"
            alt="Himalayan landscapes curated by JSR Tours and Travels"
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-transparent to-transparent" />
          <div className="absolute top-4 left-4">
            <JsrLogo compact size="lg" className="drop-shadow-lg" />
          </div>
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <MapPin className="w-4 h-4" />
              Panagarh, Darjeeling More, Paschim Bardhaman
            </p>
            <p className="text-lg font-bold mt-1">{BUSINESS_INFO.tagline}</p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            About Us
          </span>
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Thoughtful Travel Planning from Panagarh, West Bengal
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            JSR Tours and Travels is a dedicated travel agency based at Panagarh, Darjeeling More in Paschim Bardhaman, serving families, couples, groups, and corporate travellers across West Bengal and beyond. Every holiday we plan begins with listening—understanding your comfort expectations, travel pace, and budget before presenting transparent options.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <Compass className="w-5 h-5 text-emerald-600 mb-2" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Our Mission</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Deliver comfortable, well-paced journeys backed by honest pricing and responsive human support.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <Eye className="w-5 h-5 text-sky-600 mb-2" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Our Vision</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Be Paschim Bardhaman&apos;s most trusted travel partner for transparent, personalised holidays.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <HeartHandshake className="w-5 h-5 text-amber-500 mb-2" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Our Values</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Clarity before booking, flexibility in planning, and responsible customer care at every step.
              </p>
            </div>
          </div>

          {compact && (
            <div className="pt-2">
              <Link href="/about">
                <Button variant="default">Read More About JSR Tours &amp; Travels</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
