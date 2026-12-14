"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  MessageCircle,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/business-config";

const HERO_SLIDES = [
  {
    src: "/images/hero-darjeeling.jpg",
    alt: "Kanchenjunga sunrise over Darjeeling tea estates",
    badge: "Darjeeling & Eastern Himalayas",
  },
  {
    src: "/images/hero-kashmir.jpg",
    alt: "Serene Dal Lake shikara boat in Kashmir",
    badge: "Kashmir Paradise Holidays",
  },
  {
    src: "/images/dest-gangtok.jpg",
    alt: "Tsomgo Lake and prayer flags in Sikkim",
    badge: "Gangtok & Sikkim Expeditions",
  },
  {
    src: "/images/dest-goa.jpg",
    alt: "Golden coastal sunset beach destination",
    badge: "Goa, Andaman & Coastal Escapes",
  },
];

export function HeroSection() {
  const { t } = useApp();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const current = HERO_SLIDES[index];

  return (
    <section
      aria-label="Featured Travel Destinations Hero"
      className="relative min-h-[64vh] sm:min-h-[76vh] lg:min-h-[84vh] flex items-center overflow-hidden bg-[#0F172A] text-white"
    >
      {/* Background Image Slider */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.src}
          initial={{ opacity: 0.25, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.2 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <Image
            src={current.src}
            alt={current.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {/* Gradient Overlays for readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/65 to-[#0F172A]/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-[#0F172A]/40" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-16 sm:pb-24 lg:py-24 w-full">
        <div className="max-w-3xl space-y-5 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-medium text-amber-300">
            <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{current.badge}</span>
          </div>

          <h1 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.14] text-white">
            {t("hero.heading")}
          </h1>

          <p className="text-base sm:text-2xl font-semibold text-amber-300">
            {t("hero.subheading")}
          </p>

          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            {t("hero.description")}
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-2">
            <Link href="/packages" className="w-full sm:w-auto">
              <Button variant="gold" size="lg" className="w-full sm:w-auto font-bold shadow-lg">
                {t("hero.ctaExplore")}
              </Button>
            </Link>
            <Link href="/trip-planner" className="w-full sm:w-auto">
              <Button variant="sky" size="lg" className="w-full sm:w-auto font-semibold shadow-lg">
                <Sparkles className="w-4 h-4" />
                {t("hero.ctaPlan")}
              </Button>
            </Link>
            <a
              href={buildWhatsAppUrl(
                "Hello JSR Tours and Travels! I would like to plan a customised holiday package."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button variant="emerald" size="lg" className="w-full sm:w-auto font-semibold shadow-lg">
                <MessageCircle className="w-4.5 h-4.5" />
                {t("hero.ctaWhatsapp")}
              </Button>
            </a>
          </div>
        </div>

        {/* Accessible Slider Playback Controls */}
        <div className="mt-8 sm:mt-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide ${i + 1}: ${s.badge}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === index ? "w-8 bg-amber-400" : "w-2.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play hero slideshow" : "Pause hero slideshow"}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white cursor-pointer"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous slide"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next slide"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
