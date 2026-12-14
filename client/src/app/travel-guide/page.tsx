"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import { NewsletterSection } from "@/components/sections/newsletter-section";
import { SEED_BLOG_POSTS } from "@/data/seed-data";

export default function TravelGuidePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    "Destination Guides",
    "Travel Tips",
    "Weekend Getaways",
    "Honeymoon Destinations",
    "Budget Travel",
    "Family Holidays",
    "Seasonal Travel",
    "Packing Guides",
    "Road Trip Guides",
  ];

  const posts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SEED_BLOG_POSTS.filter((p) => {
      const catOk = category === "All" || p.category === category || p.tags.includes(category);
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [search, category]);

  return (
    <>
      <div className="bg-[#0F172A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Destination Guides &amp; Blog
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold mt-2">
            JSR Travel Guide
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            Seasonal travel advice, packing lists, weekend getaways from Panagarh, and destination insights.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  category === cat
                    ? "bg-[#0F172A] text-white dark:bg-emerald-600"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {posts.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            No articles matched your filter. Try selecting &ldquo;All&rdquo;.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.map((post) => (
              <article
                key={post.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col"
              >
                <div className="relative h-48">
                  <Image src={post.coverImage} alt={post.title} fill sizes="33vw" className="object-cover" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F172A]/85 text-amber-300 text-[11px] font-semibold">
                    {post.category}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTimeMinutes} min read
                    </p>
                    <h2 className="font-bold text-base">
                      <Link href={`/travel-guide/${post.slug}`} className="hover:text-emerald-600">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{post.excerpt}</p>
                  </div>
                  <Link
                    href={`/travel-guide/${post.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline"
                  >
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <NewsletterSection />
    </>
  );
}
