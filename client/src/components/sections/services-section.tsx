import React from "react";
import {
  Briefcase,
  Building2,
  Camera,
  Car,
  Compass,
  Globe,
  Heart,
  Map,
  Mountain,
  Plane,
  Sliders,
  Sparkles,
  Train,
  Users,
} from "lucide-react";
import { TRAVEL_SERVICES } from "@/data/seed-data";

const ICON_MAP = {
  Map,
  Globe,
  Sliders,
  Users,
  Heart,
  Car,
  Building2,
  Train,
  Plane,
  Briefcase,
  Compass,
  Camera,
  Sparkles,
  Mountain,
} as const;

export function ServicesSection({ limit }: { limit?: number }) {
  const list = limit ? TRAVEL_SERVICES.slice(0, limit) : TRAVEL_SERVICES;

  return (
    <section id="services" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
          What We Offer
        </span>
        <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
          Our Travel &amp; Mobility Services
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          End-to-end holiday planning, dependable cab rentals, and responsive travel support from Panagarh across India and Bhutan.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {list.map((srv) => {
          const Icon = ICON_MAP[srv.icon as keyof typeof ICON_MAP] || Compass;
          return (
            <div
              key={srv.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                {srv.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {srv.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
