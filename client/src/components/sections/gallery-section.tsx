"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MapPin, X, ZoomIn, ZoomOut } from "lucide-react";
import { SEED_GALLERY } from "@/data/seed-data";

export function GallerySection({ limit }: { limit?: number }) {
  const [category, setCategory] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const categories = ["All", "Mountains", "Beaches", "Wildlife", "Road Trips", "Sightseeing", "Travel Experiences"];

  const filtered = useMemo(() => {
    const items = category === "All" ? SEED_GALLERY : SEED_GALLERY.filter((g) => g.category === category);
    return limit ? items.slice(0, limit) : items;
  }, [category, limit]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section id="gallery" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Visual Inspiration
          </span>
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
            Travel Gallery
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Mountains, beaches, wildlife trails, and road-trip inspiration curated for your next holiday.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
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

      {/* Masonry-inspired responsive grid */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
        {filtered.map((item, idx) => (
          <figure
            key={item.id}
            onClick={() => {
              setLightboxIdx(idx);
              setZoomed(false);
            }}
            className="break-inside-avoid group relative rounded-2xl overflow-hidden bg-slate-900 cursor-pointer shadow-sm hover:shadow-xl transition-all"
          >
            <div className={`relative w-full ${idx % 2 === 0 ? "h-64" : "h-80"}`}>
              <Image
                src={item.mediaUrl}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent opacity-90" />
            <figcaption className="absolute bottom-3 left-4 right-4 text-white">
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-bold">
                {item.category}
              </span>
              <h3 className="font-bold text-sm mt-1.5">{item.title}</h3>
              <p className="text-[11px] text-slate-300 inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-400" />
                {item.location}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      {activeItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label="Toggle zoom"
            className="absolute top-4 right-16 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="max-w-4xl w-full flex flex-col items-center">
            <div
              className={`relative w-full h-[65vh] transition-transform duration-300 ${
                zoomed ? "scale-125" : "scale-100"
              }`}
            >
              <Image
                src={activeItem.mediaUrl}
                alt={activeItem.title}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
            <div className="mt-4 text-center text-white">
              <h3 className="font-bold text-lg">{activeItem.title}</h3>
              <p className="text-xs text-slate-300 mt-1">{activeItem.caption}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </section>
  );
}
