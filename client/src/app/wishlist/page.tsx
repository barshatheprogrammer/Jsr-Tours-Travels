"use client";

import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PackageCard } from "@/components/sections/package-card";
import { Button } from "@/components/ui/button";
import { SEED_PACKAGES } from "@/data/seed-data";

export default function WishlistPage() {
  const { wishlistPackages } = useApp();
  const saved = SEED_PACKAGES.filter((p) => wishlistPackages.includes(p.slug));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-rose-500 inline-flex items-center gap-1.5">
          <Heart className="w-4 h-4 fill-rose-500" />
          Saved Favourites
        </span>
        <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold mt-1">
          Your Saved Tour Wishlist
        </h1>
      </div>

      {saved.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            Your wishlist is empty. Tap the heart icon on any tour package to save it here.
          </p>
          <Link href="/packages">
            <Button variant="emerald">Explore Tour Packages</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
