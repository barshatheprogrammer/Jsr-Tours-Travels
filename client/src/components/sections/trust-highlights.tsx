import React from "react";
import {
  Car,
  Compass,
  Headphones,
  HeartHandshake,
  MapPinned,
  MessageCircle,
  ShieldCheck,
  Sliders,
  Sparkles,
  Wallet,
} from "lucide-react";

const WHY_CHOOSE_ITEMS = [
  {
    title: "Personalised Travel Planning",
    desc: "Itineraries tailored around your family pace, hotel comfort, and travel dates.",
    icon: Sliders,
  },
  {
    title: "Competitive Tour Packages",
    desc: "Clear itemised quotations matching your preferred stay tier and budget.",
    icon: Wallet,
  },
  {
    title: "Comfortable Transportation",
    desc: "Well-coordinated Sedans, SUVs, Tempo Travellers, and coaches via verified partners.",
    icon: Car,
  },
  {
    title: "Flexible Travel Options",
    desc: "Adjust nights, pickup cities, meal plans, or sightseeing stops effortlessly.",
    icon: Compass,
  },
  {
    title: "Transparent Communication",
    desc: "Honest pricing breakdowns, written terms, and zero hidden charges.",
    icon: ShieldCheck,
  },
  {
    title: "Customer-Focused Support",
    desc: "Responsive assistance from enquiry stage right through your return journey.",
    icon: Headphones,
  },
  {
    title: "Local Destination Knowledge",
    desc: "Practical route insights across West Bengal, Darjeeling, Sikkim, Dooars & beyond.",
    icon: MapPinned,
  },
  {
    title: "Easy WhatsApp Enquiries",
    desc: "Instant pre-filled enquiry messaging directly to +91 7679829350.",
    icon: MessageCircle,
  },
  {
    title: "Customised Holiday Experiences",
    desc: "Honeymoons, family reunions, pilgrimages, and corporate offsites designed with care.",
    icon: Sparkles,
  },
  {
    title: "Hassle-Free Travel Assistance",
    desc: "Coordinated pickups, permit guidance, and single-point travel desk support.",
    icon: HeartHandshake,
  },
];

export function TrustHighlightsStrip() {
  const highlights = [
    "Personalised Holiday Quotes",
    "Panagarh & Pan-India Support",
    "Transparent Written Terms",
    "Direct WhatsApp Travel Desk",
  ];
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {highlights.map((item) => (
          <div
            key={item}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 shadow-xs"
          >
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WhyChooseSection() {
  return (
    <section id="why-choose-us" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
          Trust &amp; Care
        </span>
        <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
          Why Choose JSR Tours and Travels?
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Your Journey, Our Responsibility — built on transparent quotes, local expertise, and dependable care.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {WHY_CHOOSE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                {item.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
