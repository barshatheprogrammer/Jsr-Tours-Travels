import React from "react";
import Link from "next/link";
import { BadgePercent, Gift, MessageCircle, ShieldCheck, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/business-config";
import type { CouponRecord } from "@/types/travel";

export function OffersSection({ activeCoupons = [] }: { activeCoupons?: CouponRecord[] }) {
  const offerCategories = [
    {
      title: "Seasonal Holiday Packages",
      desc: "Customised spring, winter, and Puja vacation itineraries tailored to off-peak or peak availability.",
      icon: Gift,
    },
    {
      title: "Family & Group Tours",
      desc: "Combined vehicle and multi-room group quotations structured transparently for extended families and institutions.",
      icon: Tag,
    },
    {
      title: "Honeymoon & Early Planning",
      desc: "Plan early to unlock better hotel room selection and flexible itinerary pacing.",
      icon: BadgePercent,
    },
  ];

  return (
    <section id="offers" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#0F172A] via-slate-900 to-[#064E3B] text-white p-5 sm:p-8 lg:p-12 shadow-2xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400">
              <ShieldCheck className="w-4 h-4" />
              Transparent Offers &amp; Group Quotes
            </span>
            <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-3xl font-bold mt-2">
              Special Offers, Group Benefits &amp; Verified Coupons
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              We never publish fake discounts or artificial countdown timers. Whenever seasonal offers or coupon codes are approved by JSR Tours and Travels, they are listed here and verified server-side.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
            <a
              href={buildWhatsAppUrl(
                "Hello JSR Tours and Travels! Are there any current seasonal or group offers available for my upcoming trip?"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button variant="emerald" size="lg" className="w-full sm:w-auto">
                <MessageCircle className="w-4 h-4" />
                Ask About Group Offers
              </Button>
            </a>
            <Link href="/offers" className="w-full sm:w-auto">
              <Button variant="gold" size="lg" className="w-full sm:w-auto font-bold">
                View Offers &amp; Coupons
              </Button>
            </Link>
          </div>
        </div>

        {activeCoupons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {activeCoupons.map((cpn) => (
              <div
                key={cpn.id}
                className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-300">{cpn.category}</span>
                  <span className="px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 font-mono text-xs font-bold">
                    {cpn.code}
                  </span>
                </div>
                <h3 className="font-bold text-base">{cpn.title}</h3>
                <p className="text-xs text-slate-300">{cpn.description}</p>
                <p className="text-[11px] text-emerald-300">
                  {cpn.discountType === "percentage"
                    ? `${cpn.discountValue}% off`
                    : `₹${cpn.discountValue} off`}{" "}
                  • Min quote ₹{cpn.minBookingAmountInr.toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {offerCategories.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 space-y-2"
                >
                  <Icon className="w-6 h-6 text-amber-400" />
                  <h3 className="font-bold text-base">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
