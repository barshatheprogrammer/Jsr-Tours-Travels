"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  GitCompare,
  Heart,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Search,
  Sun,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { AuthModal } from "@/components/auth/auth-modal";
import { JsrLogo } from "@/components/brand/jsr-logo";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { SEED_DESTINATIONS, SEED_PACKAGES } from "@/data/seed-data";
import { BUSINESS_INFO, SUPPORTED_CURRENCIES } from "@/lib/business-config";
import { cn } from "@/lib/utils";
import type { LanguageCode } from "@/types/travel";

// Toggle to true whenever you want to unhide customer Sign In / Sign Up buttons
const SHOW_AUTH_BUTTONS = false;

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    language,
    setLanguage,
    t,
    currency,
    setCurrency,
    theme,
    toggleTheme,
    wishlistPackages,
    wishlistDestinations,
    compareSlugs,
    authUser,
    openAuthModal,
    signOut,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"destinations" | "packages" | "more" | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  const wishlistTotal = wishlistPackages.length + wishlistDestinations.length;

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { destinations: [], packages: [] };
    return {
      destinations: SEED_DESTINATIONS.filter(
        (d) => d.name.toLowerCase().includes(q) || d.region.toLowerCase().includes(q)
      ).slice(0, 4),
      packages: SEED_PACKAGES.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.destinationLocation.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [searchQuery]);

  const navItems = [
    { href: "/", label: t("nav.home") },
    { href: "/about", label: t("nav.about") },
    { href: "/destinations", label: t("nav.destinations"), dropdown: "destinations" as const },
    { href: "/packages", label: t("nav.packages"), dropdown: "packages" as const },
    { href: "/car-rental", label: t("nav.carRental") },
    { href: "/services", label: t("nav.services"), secondary: true },
    { href: "/gallery", label: t("nav.gallery"), secondary: true },
    { href: "/travel-guide", label: t("nav.travelGuide"), secondary: true },
    { href: "/contact", label: t("nav.contact") },
  ];

  const secondaryNavItems = navItems.filter((item) => item.secondary);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/packages?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* 1. Top Contact Information Bar */}
      <div className="bg-[#0F172A] text-slate-200 text-xs border-b border-slate-800">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-amber-400 transition-colors font-medium"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>{BUSINESS_INFO.phoneDisplay}</span>
            </a>
            <a
              href={BUSINESS_INFO.emailHref}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-amber-400 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-sky-400" />
              <span>{BUSINESS_INFO.email}</span>
            </a>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Panagarh, Darjeeling More, Paschim Bardhaman – 713148</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Currency selector */}
            <label className="sr-only" htmlFor="header-currency">
              Currency
            </label>
            <select
              id="header-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as typeof currency)}
              className="bg-slate-800/90 text-slate-100 rounded-md px-2 py-1 text-xs border border-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-400"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>

            {/* Language selector */}
            <label className="sr-only" htmlFor="header-language">
              Language
            </label>
            <select
              id="header-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-slate-800/90 text-slate-100 rounded-md px-2 py-1 text-xs border border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-400"
            >
              <option value="en">English</option>
              <option value="bn">বাংলা</option>
              <option value="hi">हिन्दी</option>
            </select>

            <a
              href={BUSINESS_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded-md font-medium transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* 2. Main Sticky Navigation Bar */}
      <nav
        aria-label="Main Navigation"
        className={cn(
          "transition-all duration-200 border-b",
          scrolled
            ? "glass-panel shadow-md border-slate-200/80 dark:border-slate-800"
            : "bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-slate-200 dark:border-slate-800"
        )}
      >
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="min-w-0 shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg">
            <JsrLogo />
          </Link>

          {/* Desktop Links */}
          <div className="hidden xl:flex items-center gap-0.5 shrink-0">
            {navItems.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              if (item.dropdown) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.dropdown!)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap",
                        active
                          ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                          : "text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                      )}
                    >
                      {item.label}
                      <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                    </Link>

                    {openDropdown === item.dropdown && (
                      <div className="absolute left-0 top-full pt-1 w-72 z-50">
                        <div className="rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-3">
                          {item.dropdown === "destinations" ? (
                            <div className="grid grid-cols-2 gap-1.5">
                              {SEED_DESTINATIONS.slice(0, 10).map((d) => (
                                <Link
                                  key={d.slug}
                                  href={`/destinations/${d.slug}`}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700"
                                >
                                  {d.name}
                                </Link>
                              ))}
                              <Link
                                href="/destinations"
                                className="col-span-2 mt-1 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-sky-600 hover:underline px-2"
                              >
                                View all 15 destinations →
                              </Link>
                            </div>
                          ) : (
                            <div className="flex flex-col gap-1">
                              {SEED_PACKAGES.slice(0, 6).map((p) => (
                                <Link
                                  key={p.slug}
                                  href={`/packages/${p.slug}`}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 flex items-center justify-between"
                                >
                                  <span className="truncate pr-2">{p.title}</span>
                                  <span className="text-[10px] text-slate-400 shrink-0">{p.durationLabel}</span>
                                </Link>
                              ))}
                              <Link
                                href="/packages"
                                className="mt-1 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-sky-600 hover:underline px-2"
                              >
                                Browse &amp; Filter All Packages →
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-2 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap",
                    item.secondary ? "hidden 2xl:inline-flex" : "inline-flex",
                    active
                      ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                      : "text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Compact "More" dropdown at xl (1280px-1535px) so links never crowd or overlap */}
            <div
              className="relative 2xl:hidden"
              onMouseEnter={() => setOpenDropdown("more")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() => setOpenDropdown((prev) => (prev === "more" ? null : "more"))}
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer",
                  secondaryNavItems.some((s) => pathname.startsWith(s.href))
                    ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                    : "text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
              >
                More
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {openDropdown === "more" && (
                <div className="absolute left-0 top-full pt-1 w-48 z-50">
                  <div className="rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-2 flex flex-col gap-1">
                    {secondaryNavItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                          pathname.startsWith(item.href)
                            ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                            : "text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700"
                        )}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search destinations and packages"
              className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Saved Wishlist"
              className="relative p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Heart className="w-4 h-4" />
              {wishlistTotal > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistTotal}
                </span>
              )}
            </Link>

            <Link
              href="/compare"
              aria-label="Compare Packages"
              className="relative hidden sm:inline-flex p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <GitCompare className="w-4 h-4" />
              {compareSlugs.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-sky-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {compareSlugs.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {SHOW_AUTH_BUTTONS &&
              (authUser ? (
                <div className="hidden md:flex items-center gap-1">
                  <span className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
                    <User className="w-3.5 h-3.5" />
                    <span className="max-w-[84px] truncate">{authUser.fullName.split(" ")[0]}</span>
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={signOut}
                    className="h-8 px-2 rounded-xl text-xs"
                    aria-label="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden 2xl:inline">Sign Out</span>
                  </Button>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openAuthModal("signin")}
                    className="h-8 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    {t("nav.signIn")}
                  </Button>
                  <Button
                    type="button"
                    variant="emerald"
                    size="sm"
                    onClick={() => openAuthModal("signup")}
                    className="h-8 px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {t("nav.signUp")}
                  </Button>
                </div>
              ))}

            <Link href="/book-now" className="hidden sm:inline-block">
              <Button variant="gold" size="sm" className="font-bold px-3 h-8 rounded-xl text-xs whitespace-nowrap">
                {t("nav.bookNow")}
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="xl:hidden p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Search Drawer */}
        {searchOpen && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search destinations (Darjeeling, Kashmir, Bhutan) or packages..."
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  autoFocus
                />
                <Button type="submit" variant="emerald">
                  Search
                </Button>
              </form>
              {searchQuery.trim() && (
                <div className="mt-3 grid sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-slate-500 mb-1">Matching Destinations</p>
                    {quickResults.destinations.length === 0 ? (
                      <p className="text-slate-400">No direct destination match.</p>
                    ) : (
                      quickResults.destinations.map((d) => (
                        <Link
                          key={d.slug}
                          href={`/destinations/${d.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="block py-1 text-slate-800 dark:text-slate-100 hover:text-emerald-600 font-medium"
                        >
                          {d.name} ({d.region})
                        </Link>
                      ))
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-500 mb-1">Matching Tour Packages</p>
                    {quickResults.packages.length === 0 ? (
                      <p className="text-slate-400">No direct package match.</p>
                    ) : (
                      quickResults.packages.map((p) => (
                        <Link
                          key={p.slug}
                          href={`/packages/${p.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="block py-1 text-slate-800 dark:text-slate-100 hover:text-emerald-600 font-medium"
                        >
                          {p.title} • {p.durationLabel}
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-1 max-h-[75vh] overflow-y-auto">
            {navItems.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "block px-3 py-2.5 rounded-xl text-sm font-medium",
                    active
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-3 space-y-2">
              {SHOW_AUTH_BUTTONS &&
                (authUser ? (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 truncate">
                      <User className="w-4 h-4 shrink-0" />
                      <span className="truncate">{authUser.fullName}</span>
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        signOut();
                        setMobileOpen(false);
                      }}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal("signin");
                      }}
                    >
                      <LogIn className="w-4 h-4" />
                      {t("nav.signIn")}
                    </Button>
                    <Button
                      type="button"
                      variant="emerald"
                      className="flex-1"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal("signup");
                      }}
                    >
                      <UserPlus className="w-4 h-4" />
                      {t("nav.signUp")}
                    </Button>
                  </div>
                ))}

              <div className="flex gap-2">
                <Link href="/book-now" className="flex-1">
                  <Button variant="gold" className="w-full font-bold">
                    {t("nav.bookNow")}
                  </Button>
                </Link>
                <Link href="/compare" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Compare ({compareSlugs.length}/3)
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
      {SHOW_AUTH_BUTTONS && <AuthModal />}
    </header>
  );
}
