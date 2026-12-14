"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Tag, XCircle } from "lucide-react";
import { OffersSection } from "@/components/sections/offers-section";
import { Button } from "@/components/ui/button";

export default function OffersPage() {
  const [code, setCode] = useState("");
  const [quotedAmountInr, setQuotedAmountInr] = useState("25000");
  const [result, setResult] = useState<{
    valid: boolean;
    message: string;
    estimatedDiscountInr?: number;
  } | null>(null);
  const [checking, setChecking] = useState(false);

  const checkCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setResult(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          quotedAmountInr: Number(quotedAmountInr) || 0,
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ valid: false, message: "Could not verify coupon right now." });
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Seasonal &amp; Group Benefits
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            Offers &amp; Promotional Coupons
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Verify promotional coupon codes securely on the server or enquire for tailored family and group tour pricing.
          </p>
        </div>
      </div>

      <OffersSection />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-600" />
            <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold">
              Server-Side Coupon Validator
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Enter a promotional code issued by JSR Tours and Travels to check live validity and eligibility.
          </p>
          <form onSubmit={checkCoupon} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Coupon Code"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm uppercase font-mono"
            />
            <input
              type="number"
              min={0}
              value={quotedAmountInr}
              onChange={(e) => setQuotedAmountInr(e.target.value)}
              placeholder="Quoted Amount (INR)"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
            />
            <Button type="submit" variant="emerald" disabled={checking}>
              {checking ? "Checking..." : "Verify Coupon"}
            </Button>
          </form>

          {result && (
            <div
              className={`rounded-xl p-3.5 text-xs sm:text-sm flex items-start gap-2 ${
                result.valid
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              }`}
            >
              {result.valid ? (
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4.5 h-4.5 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">{result.message}</p>
                {result.valid && result.estimatedDiscountInr ? (
                  <p className="text-xs mt-0.5">
                    Estimated savings on ₹{Number(quotedAmountInr).toLocaleString("en-IN")}: ₹
                    {result.estimatedDiscountInr.toLocaleString("en-IN")}
                  </p>
                ) : null}
                {result.valid && code.trim() && (
                  <Link
                    href={`/book-now?coupon=${encodeURIComponent(code.trim())}`}
                    className="inline-block mt-2 text-xs font-bold text-emerald-700 underline"
                  >
                    Enquire with This Offer →
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
